import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gt_token');
      localStorage.removeItem('gt_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const gymAPI = {
  getGyms: () => api.get('/gyms'),
  createGym: (data) => api.post('/gyms', data),
  updateGym: (id, data) => api.put(`/gyms/${id}`, data),
  getUsers: (gymId) => api.get(`/gyms/${gymId}/users`),
  createUser: (data) => api.post('/gyms/users', data),
  updateUser: (id, data) => api.put(`/gyms/users/${id}`, data),
};

export const calcAPI = {
  preview: (data) => api.post('/calc/preview', data),
  saveMetrics: (data) => api.post('/calc/metrics', data),
  getLatestMetrics: (userId) => userId ? api.get(`/calc/metrics/latest/${userId}`) : api.get('/calc/metrics/latest'),
  getHistory: () => api.get('/calc/metrics/history'),
  logOneRM: (data) => api.post('/calc/one-rm', data),
  getOneRMLogs: () => api.get('/calc/one-rm'),
};

export const workoutAPI = {
  getAll: (clientId) => api.get('/workouts', { params: clientId ? { client_id: clientId } : {} }),
  getDetail: (id) => api.get(`/workouts/${id}`),
  create: (data) => api.post('/workouts', data),
  delete: (id) => api.delete(`/workouts/${id}`),
};

export const mealAPI = {
  getPlans: () => api.get('/meals/plans'),
  createPlan: (data) => api.post('/meals/plans', data),
  getLogs: (userId, date) => {
    const params = {};
    if (date) params.date = date;
    return userId ? api.get(`/meals/logs/${userId}`, { params }) : api.get('/meals/logs', { params });
  },
  createLog: (formData) => api.post('/meals/logs', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateLog: (id, data) => api.patch(`/meals/logs/${id}`, data),
  addProgress: (formData) => api.post('/meals/progress', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getProgress: (userId) => userId ? api.get(`/meals/progress/${userId}`) : api.get('/meals/progress'),
};

export default api;
