import { Container, Typography, Paper, Box } from '@mui/material';

interface StudentsProps {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function Students({ showNotification }: StudentsProps) {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Students
      </Typography>
      
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Students management functionality would be implemented here
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}