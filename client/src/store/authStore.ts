import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

interface School {
  id: string;
  name: string;
  domain: string;
  settings: {
    theme: {
      primary: string;
      secondary: string;
    };
    features: {
      enableCsvImport: boolean;
      enableAiAssistant: boolean;
    };
  };
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  schoolId: string;
  school?: School;
}

interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, schoolDomain: string) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password: string, schoolDomain: string, role:string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      loading: false,
      error: null,
      
      login: async (email, password, schoolDomain) => {
        try {
          set({ loading: true, error: null });
          
          const response = await axios.post('http://localhost:8000/api/auth/login', {
            email,
            password,
            schoolDomain
          });
          
          const { token, user } = response.data;
          localStorage.setItem('token', token); // 👈 Add this in login success handler

          set({ token, user, loading: false });
        } catch (error) {
          const message = 
            axios.isAxiosError(error) && error.response 
              ? error.response.data.error 
              : 'Failed to login';
          
          set({ error: message, loading: false });
          throw new Error(message);
        }
      },
      
      register: async (firstName, lastName, email, password, schoolDomain, role) => {
        try {
          set({ loading: true, error: null });
          
          const response = await axios.post('http://localhost:8000/api/auth/register', {
            firstName,
            lastName,
            email,
            password,
            schoolDomain,
            role
          });
          
          const { token, user } = response.data;
          localStorage.setItem('token', token); // 👈 Add this in login success handler

          set({ token, user, loading: false });
        } catch (error) {
          const message = 
            axios.isAxiosError(error) && error.response 
              ? error.response.data.error 
              : 'Failed to register';
          
          set({ error: message, loading: false });
          throw new Error(message);
        }
      },
      
      logout: () => {
          localStorage.removeItem('token'); // 👈 Clean it up too!
        set({ token: null, user: null });
      },
      
      checkAuth: () => {
        const { token } = get();
        
        if (token) {
          // Set the default auth header for future requests
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
          delete axios.defaults.headers.common['Authorization'];
        }
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);