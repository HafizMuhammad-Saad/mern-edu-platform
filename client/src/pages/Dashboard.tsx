import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Skeleton,
} from '@mui/material';
import {
  School as SchoolIcon,
  Person as PersonIcon,
  Class as ClassIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

interface DashboardStats {
  studentCount: number;
  classCount: number;
  teacherCount: number;
  recentClasses: {
    _id: string;
    name: string;
    code: string;
    teacherName: string;
  }[];
  recentStudents: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  }[];
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // For demo purposes, we'll create mock data instead of actual API calls
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // In a real app, this would be an API call like:
        // const response = await axios.get('/api/dashboard/stats');
        // setStats(response.data);
        
        // Mock data for demonstration
        setTimeout(() => {
          setStats({
            studentCount: 50,
            classCount: 10,
            teacherCount: 5,
            recentClasses: [
              { _id: '1', name: 'Mathematics 101', code: 'MATH101', teacherName: 'Teacher1 Smith' },
              { _id: '2', name: 'Science 101', code: 'SCI101', teacherName: 'Teacher2 Smith' },
              { _id: '3', name: 'History 101', code: 'HIST101', teacherName: 'Teacher3 Smith' },
            ],
            recentStudents: [
              { _id: '1', firstName: 'Student1', lastName: 'Johnson', email: 'student1@example.edu' },
              { _id: '2', firstName: 'Student2', lastName: 'Johnson', email: 'student2@example.edu' },
              { _id: '3', firstName: 'Student3', lastName: 'Johnson', email: 'student3@example.edu' },
            ]
          });
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Welcome, {user?.firstName} {user?.lastName}
      </Typography>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              bgcolor: 'primary.light',
              color: 'primary.contrastText',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <SchoolIcon sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h4" component="div" sx={{ mb: 1 }}>
              {loading ? <Skeleton width={60} /> : stats?.studentCount}
            </Typography>
            <Typography variant="subtitle1" component="div">
              Students
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              bgcolor: 'secondary.light',
              color: 'secondary.contrastText',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <ClassIcon sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h4" component="div" sx={{ mb: 1 }}>
              {loading ? <Skeleton width={60} /> : stats?.classCount}
            </Typography>
            <Typography variant="subtitle1" component="div">
              Classes
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 4,
              bgcolor: 'success.light',
              color: 'success.contrastText',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <PersonIcon sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h4" component="div" sx={{ mb: 1 }}>
              {loading ? <Skeleton width={60} /> : stats?.teacherCount}
            </Typography>
            <Typography variant="subtitle1" component="div">
              Teachers
            </Typography>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Recent Activity */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardHeader
              title="Recent Classes"
              subheader="Newly added classes"
              avatar={
                <Avatar sx={{ bgcolor: 'secondary.main' }}>
                  <ClassIcon />
                </Avatar>
              }
            />
            <Divider />
            <CardContent>
              {loading ? (
                Array.from(new Array(3)).map((_, index) => (
                  <Box key={index} sx={{ display: 'flex', my: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                    <Box width="100%">
                      <Skeleton width="80%" height={24} />
                      <Skeleton width="60%" height={20} />
                    </Box>
                  </Box>
                ))
              ) : (
                <List>
                  {stats?.recentClasses.map((classItem) => (
                    <ListItem key={classItem._id} alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.light' }}>
                          <AssignmentIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={classItem.name}
                        secondary={
                          <>
                            <Typography
                              component="span"
                              variant="body2"
                              color="text.primary"
                            >
                              {classItem.code}
                            </Typography>
                            {` — Taught by ${classItem.teacherName}`}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3 }}>
            <CardHeader
              title="Recent Students"
              subheader="Newly registered students"
              avatar={
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <PersonIcon />
                </Avatar>
              }
            />
            <Divider />
            <CardContent>
              {loading ? (
                Array.from(new Array(3)).map((_, index) => (
                  <Box key={index} sx={{ display: 'flex', my: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ mr: 2 }} />
                    <Box width="100%">
                      <Skeleton width="80%" height={24} />
                      <Skeleton width="60%" height={20} />
                    </Box>
                  </Box>
                ))
              ) : (
                <List>
                  {stats?.recentStudents.map((student) => (
                    <ListItem key={student._id} alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar>
                          {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${student.firstName} ${student.lastName}`}
                        secondary={student.email}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}