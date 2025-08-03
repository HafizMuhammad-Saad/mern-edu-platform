import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Tabs,
  Tab,
  Button,
  Divider,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Grid,
  Alert,
  AlertTitle,
} from '@mui/material';
import {
  UploadFile as UploadIcon,
  Check as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Person as PersonIcon,
  Class as ClassIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import Papa from 'papaparse';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`import-tabpanel-${index}`}
      aria-labelledby={`import-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ImportDataProps {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function ImportData({ showNotification }: ImportDataProps) {
  const { user } = useAuthStore();
  const [tabValue, setTabValue] = useState(0);
  const [studentsFile, setStudentsFile] = useState<File | null>(null);
  const [classesFile, setClassesFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: boolean;
    count: number;
    warnings: string[];
    type: 'students' | 'classes';
  } | null>(null);
  const [previewData, setPreviewData] = useState<any[] | null>(null);
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setImportResults(null);
    setPreviewData(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'students' | 'classes') => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      if (file.type !== 'text/csv') {
        showNotification('Please upload a CSV file', 'error');
        return;
      }
      
      if (type === 'students') {
        setStudentsFile(file);
      } else {
        setClassesFile(file);
      }
      
      // Parse the CSV for preview
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setPreviewData(results.data.slice(0, 5)); // Preview first 5 rows
        },
        error: (error) => {
          showNotification(`Error parsing CSV: ${error.message}`, 'error');
        }
      });
      
      setImportResults(null);
    }
  };

  const handleImport = async (type: 'students' | 'classes') => {
    const file = type === 'students' ? studentsFile : classesFile;
    
    if (!file) {
      showNotification('Please select a file to import', 'error');
      return;
    }
    
    if (!user?.schoolId) {
      showNotification('School ID is missing', 'error');
      return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('schoolId', user.schoolId);
    
    try {
      setUploading(true);
      
      const response = await axios.post(`/api/import/${type}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setImportResults({
        success: response.data.success,
        count: response.data.message.match(/\d+/)?.[0] || 0,
        warnings: response.data.warnings || [],
        type,
      });
      
      showNotification(
        `Successfully imported ${response.data.message.match(/\d+/)?.[0] || 0} ${type}`,
        'success'
      );
    } catch (error) {
      let errorMessage = 'Import failed';
      
      if (axios.isAxiosError(error) && error.response) {
        errorMessage = error.response.data.error || errorMessage;
        if (error.response.data.details) {
          errorMessage += ': ' + error.response.data.details.join(', ');
        }
      }
      
      showNotification(errorMessage, 'error');
    } finally {
      setUploading(false);
    }
  };
  
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Import Data
      </Typography>
      
      <Paper sx={{ width: '100%', borderRadius: 2, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="import tabs">
            <Tab label="Import Students" icon={<PersonIcon />} iconPosition="start" />
            <Tab label="Import Classes" icon={<ClassIcon />} iconPosition="start" />
          </Tabs>
        </Box>
        
        {/* Students Import Panel */}
        <TabPanel value={tabValue} index={0}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Import Students from CSV
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Upload a CSV file with the following columns: firstName, lastName, email, studentId
            </Typography>
            
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadIcon />}
              sx={{ mt: 2 }}
              disabled={uploading}
            >
              Select CSV File
              <input
                type="file"
                accept=".csv"
                hidden
                onChange={(e) => handleFileChange(e, 'students')}
              />
            </Button>
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {studentsFile ? `Selected file: ${studentsFile.name}` : 'No file selected'}
            </Typography>
            
            {previewData && previewData.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1">Preview:</Typography>
                <Box sx={{ maxHeight: '200px', overflow: 'auto', bgcolor: 'background.default', p: 2, borderRadius: 1 }}>
                  <pre>{JSON.stringify(previewData, null, 2)}</pre>
                </Box>
              </Box>
            )}
            
            <Divider sx={{ my: 3 }} />
            
            <Button
              variant="contained"
              startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <UploadIcon />}
              onClick={() => handleImport('students')}
              disabled={!studentsFile || uploading}
              sx={{ mt: 2 }}
            >
              {uploading ? 'Uploading...' : 'Upload and Import'}
            </Button>
          </Box>
          
          {/* Import Results for Students */}
          {importResults && importResults.type === 'students' && (
            <Box sx={{ mt: 4 }}>
              <Alert severity={importResults.success ? 'success' : 'error'} sx={{ mb: 2 }}>
                <AlertTitle>{importResults.success ? 'Import Successful' : 'Import Failed'}</AlertTitle>
                {importResults.success
                  ? `Successfully imported ${importResults.count} students`
                  : 'Failed to import students'}
              </Alert>
              
              {importResults.warnings && importResults.warnings.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1">Warnings:</Typography>
                  <List dense>
                    {importResults.warnings.map((warning, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <InfoIcon color="warning" />
                        </ListItemIcon>
                        <ListItemText primary={warning} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </TabPanel>
        
        {/* Classes Import Panel */}
        <TabPanel value={tabValue} index={1}>
          <Box>
            <Typography variant="h6" gutterBottom>
              Import Classes from CSV
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Upload a CSV file with the following columns: name, code, description, teacherEmail, semester, year
            </Typography>
            
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadIcon />}
              sx={{ mt: 2 }}
              disabled={uploading}
            >
              Select CSV File
              <input
                type="file"
                accept=".csv"
                hidden
                onChange={(e) => handleFileChange(e, 'classes')}
              />
            </Button>
            
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {classesFile ? `Selected file: ${classesFile.name}` : 'No file selected'}
            </Typography>
            
            {previewData && previewData.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1">Preview:</Typography>
                <Box sx={{ maxHeight: '200px', overflow: 'auto', bgcolor: 'background.default', p: 2, borderRadius: 1 }}>
                  <pre>{JSON.stringify(previewData, null, 2)}</pre>
                </Box>
              </Box>
            )}
            
            <Divider sx={{ my: 3 }} />
            
            <Button
              variant="contained"
              startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <UploadIcon />}
              onClick={() => handleImport('classes')}
              disabled={!classesFile || uploading}
              sx={{ mt: 2 }}
            >
              {uploading ? 'Uploading...' : 'Upload and Import'}
            </Button>
          </Box>
          
          {/* Import Results for Classes */}
          {importResults && importResults.type === 'classes' && (
            <Box sx={{ mt: 4 }}>
              <Alert severity={importResults.success ? 'success' : 'error'} sx={{ mb: 2 }}>
                <AlertTitle>{importResults.success ? 'Import Successful' : 'Import Failed'}</AlertTitle>
                {importResults.success
                  ? `Successfully imported ${importResults.count} classes`
                  : 'Failed to import classes'}
              </Alert>
              
              {importResults.warnings && importResults.warnings.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1">Warnings:</Typography>
                  <List dense>
                    {importResults.warnings.map((warning, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <InfoIcon color="warning" />
                        </ListItemIcon>
                        <ListItemText primary={warning} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          )}
        </TabPanel>
      </Paper>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Student CSV Format
            </Typography>
            <Typography variant="body2" paragraph>
              Your CSV file should have the following columns:
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="firstName" 
                  secondary="Required. The student's first name." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="lastName" 
                  secondary="Required. The student's last name." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="email" 
                  secondary="Required. Must be unique within the school." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <InfoIcon color="info" />
                </ListItemIcon>
                <ListItemText 
                  primary="studentId" 
                  secondary="Optional. External ID for the student." 
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Class CSV Format
            </Typography>
            <Typography variant="body2" paragraph>
              Your CSV file should have the following columns:
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="name" 
                  secondary="Required. The class name." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="code" 
                  secondary="Required. Must be unique within the school." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckIcon color="success" />
                </ListItemIcon>
                <ListItemText 
                  primary="teacherEmail" 
                  secondary="Required. Email of an existing teacher." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <InfoIcon color="info" />
                </ListItemIcon>
                <ListItemText 
                  primary="description" 
                  secondary="Optional. Description of the class." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <InfoIcon color="info" />
                </ListItemIcon>
                <ListItemText 
                  primary="semester" 
                  secondary="Optional. Fall, Spring, Summer, or Winter." 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <InfoIcon color="info" />
                </ListItemIcon>
                <ListItemText 
                  primary="year" 
                  secondary="Optional. Defaults to current year." 
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}