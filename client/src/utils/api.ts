import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api'
});

api.interceptors.request.use((config) => {
    
    const token = localStorage.getItem('token');
//   console.log('Token from localStorage:', token); // 👈 Check this
  if (token) {    
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn('No token found in localStorage');
  }
  return config;
});

export default api;
