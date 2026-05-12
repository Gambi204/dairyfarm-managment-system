// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  // This points to your running Express server
  baseURL: 'http://localhost:5000/api', 
});

// This automatically attaches the JWT token to every request if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('maziwa_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;