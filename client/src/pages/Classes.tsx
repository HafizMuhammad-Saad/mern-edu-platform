// import { Container, Typography, Paper, Box } from '@mui/material';

// interface ClassesProps {
//   showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
// }

// export default function Classes({ showNotification }: ClassesProps) {
//   return (
//     <Container maxWidth="lg">
//       <Typography variant="h4" component="h1" gutterBottom>
//         Classes
//       </Typography>
      
//       <Paper sx={{ p: 3, borderRadius: 2 }}>
//         <Box sx={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
//           <Typography variant="h6" color="text.secondary">
//             Classes management functionality would be implemented here
//           </Typography>
//         </Box>
//       </Paper>
//     </Container>
//   );
// }

import { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import api from '../utils/api'

interface ClassesProps {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

interface ClassItem {
  _id: string;
  name: string;
  code: string;
  description: string;
  semester: string;
  year: number;
  capacity: number;
  enrollmentCount: number;
  active: boolean;
  teacherId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  schedule: {
    startDate: string;
    endDate: string;
    daysOfWeek: number[];
    startTime: string;
    endTime: string;
  };
}


export default function Classes({ showNotification }: ClassesProps) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const {user} = useAuthStore((state) => state);
  // console.log('User from auth store:', user?.role);
  
  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      // console.log('Fetched classes:', res.data.data);
      
      setClasses(res.data.data);
    } catch (error: any) {
      showNotification('Failed to fetch classes', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const getDayNames = (days: number[]) => {
  const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return days.map((d) => dayMap[d]).join(', ');
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};


  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4, mb: 2 }}>
        <Typography variant="h4" fontWeight={600}>
          Classes
        </Typography>
        {(user?.role.toLowerCase() === 'teacher' || user?.role.toLowerCase() === 'admin') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ borderRadius: 2 }}
            onClick={() => showNotification('Feature coming soon!', 'info')}
          >
            New Class
          </Button>
        )}
      </Box>

      {/* <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<AddIcon />} sx={{ borderRadius: 2 }}>
          New Class
        </Button>
      </Box> */}

      <Paper sx={{ p: 3, borderRadius: 3, backgroundColor: '#f9f9f9', boxShadow: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : classes.length === 0 ? (
          <Typography align="center" color="text.secondary" variant="h6">
            No classes found.
          </Typography>
        ) : (
         <Grid container spacing={3}>
  {classes.map((classItem) => (
    <Grid item xs={12} sm={6} md={4} key={classItem._id}>
      <Paper
        elevation={2}
        sx={{
          p: 2,
          borderRadius: 2,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>
            {classItem.name} ({classItem.code})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Taught by {classItem.teacherId.firstName} {classItem.teacherId.lastName}
          </Typography>

          <Box mt={1}>
            <Typography variant="body2" fontWeight={500}>
              Schedule:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {getDayNames(classItem.schedule.daysOfWeek)}<br />
              {classItem.schedule.startTime} - {classItem.schedule.endTime}
            </Typography>
          </Box>

          <Box mt={1}>
            <Typography variant="body2">
              {classItem.semester} {classItem.year}
            </Typography>
          </Box>

          <Box mt={1}>
            <Typography variant="body2" color="text.secondary">
              {formatDate(classItem.schedule.startDate)} → {formatDate(classItem.schedule.endDate)}
            </Typography>
          </Box>
        </Box>

        <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2">
            👥 {classItem.enrollmentCount} / {classItem.capacity}
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: classItem.active ? 'green' : 'red', fontWeight: 600 }}
          >
            {classItem.active ? 'Active' : 'Inactive'}
          </Typography>
        </Box>
      </Paper>
    </Grid>
  ))}
</Grid>
        )}
      </Paper>
    </Container>
  );
}
