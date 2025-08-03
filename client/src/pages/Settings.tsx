import { Container, Typography, Paper, Box } from '@mui/material';

interface SettingsProps {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function Settings({ showNotification }: SettingsProps) {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Settings and customization options would be implemented here
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}