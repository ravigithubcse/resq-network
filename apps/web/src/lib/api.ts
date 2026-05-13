import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api', headers: { 'Content-Type': 'application/json' } });
api.interceptors.request.use((config) => { const token = localStorage.getItem('resq-auth'); if (token) { try { const parsed = JSON.parse(token); if (parsed.state?.token) config.headers.Authorization = `Bearer ${parsed.state.token}`; } catch (e) {} } return config; });
api.interceptors.response.use((response) => response, (error) => { if (error.response?.status === 401) { localStorage.removeItem('resq-auth'); window.location.href = '/login'; } return Promise.reject(error); });
export default api;
