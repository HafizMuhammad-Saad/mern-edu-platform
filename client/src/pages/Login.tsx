import { useState } from 'react';
import { 
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Tab,
  Tabs,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';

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
      id={`auth-tabpanel-${index}`}
      aria-labelledby={`auth-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface LoginProps {
  showNotification: (message: string, severity: 'success' | 'error' | 'info' | 'warning') => void;
}

export default function Login({ showNotification }: LoginProps) {
  const { login, register } = useAuthStore();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    schoolDomain: '',
    showPassword: false,
  });
  
  // Register form state
  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    schoolDomain: '',
    showPassword: false,
    role: 'STUDENT', // default to student
  });
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  const handleLoginChange = (prop: keyof typeof loginData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setLoginData({ ...loginData, [prop]: event.target.value });
  };
  
  const handleRegisterChange = (prop: keyof typeof registerData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRegisterData({ ...registerData, [prop]: event.target.value });
  };
  
  const togglePasswordVisibility = (formType: 'login' | 'register') => {
    if (formType === 'login') {
      setLoginData({
        ...loginData,
        showPassword: !loginData.showPassword,
      });
    } else {
      setRegisterData({
        ...registerData,
        showPassword: !registerData.showPassword,
      });
    }
  };
  
  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!loginData.email || !loginData.password || !loginData.schoolDomain) {
      showNotification('Please fill in all fields', 'error');
      return;
    }
    
    try {
      setLoading(true);
      await login(loginData.email, loginData.password, loginData.schoolDomain);
      showNotification('Login successful', 'success');
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Login failed',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };
  
  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Validate form
    if (
      !registerData.firstName ||
      !registerData.lastName ||
      !registerData.email ||
      !registerData.password ||
      !registerData.confirmPassword ||
      !registerData.schoolDomain
    ) {
      showNotification('Please fill in all fields', 'error');
      return;
    }
    
    if (registerData.password !== registerData.confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return;
    }
    
    if (registerData.password.length < 8) {
      showNotification('Password must be at least 8 characters', 'error');
      return;
    }
    
    try {
      setLoading(true);
      await register(
        registerData.firstName,
        registerData.lastName,
        registerData.email,
        registerData.password,
        registerData.schoolDomain,
        registerData.role
      );
      showNotification('Registration successful', 'success');
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Registration failed',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Container component="main" maxWidth="sm" sx={{ height: '100vh', display: 'flex', alignItems: 'center' }}>
      <Paper elevation={3} sx={{ width: '100%', borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="auth tabs"
            variant="fullWidth"
          >
            <Tab label="Login" />
            <Tab label="Register" />
          </Tabs>
        </Box>
        
        {/* Login Form */}
        <TabPanel value={tabValue} index={0}>
          <Typography component="h1" variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
            Sign in to your account
          </Typography>
          <Box component="form" onSubmit={handleLogin} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={loginData.email}
              onChange={handleLoginChange('email')}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={loginData.showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={loginData.password}
              onChange={handleLoginChange('password')}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => togglePasswordVisibility('login')}
                      edge="end"
                    >
                      {loginData.showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="schoolDomain"
              label="School Domain"
              name="schoolDomain"
              placeholder="example.edu"
              value={loginData.schoolDomain}
              onChange={handleLoginChange('schoolDomain')}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </Box>
        </TabPanel>
        
        {/* Register Form */}
        <TabPanel value={tabValue} index={1}>
          <Typography component="h1" variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
            Create an account
          </Typography>
          <Box component="form" onSubmit={handleRegister} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  autoComplete="given-name"
                  name="firstName"
                  required
                  fullWidth
                  id="firstName"
                  label="First Name"
                  autoFocus
                  value={registerData.firstName}
                  onChange={handleRegisterChange('firstName')}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  autoComplete="family-name"
                  value={registerData.lastName}
                  onChange={handleRegisterChange('lastName')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  value={registerData.email}
                  onChange={handleRegisterChange('email')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={registerData.showPassword ? 'text' : 'password'}
                  id="password"
                  autoComplete="new-password"
                  value={registerData.password}
                  onChange={handleRegisterChange('password')}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => togglePasswordVisibility('register')}
                          edge="end"
                        >
                          {registerData.showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  id="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange('confirmPassword')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="schoolDomain"
                  label="School Domain"
                  name="schoolDomain"
                  placeholder="example.edu"
                  value={registerData.schoolDomain}
                  onChange={handleRegisterChange('schoolDomain')}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Role"
                  value={registerData.role}
                  onChange={handleRegisterChange('role')}
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </TextField>
              </Grid> 


            </Grid>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register'}
            </Button>
          </Box>
        </TabPanel>
      </Paper>
    </Container>
  );
}