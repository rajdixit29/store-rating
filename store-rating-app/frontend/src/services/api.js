import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const userApi = {
  getProfile: () => api.get('/users/me'),
  updatePassword: (data) => api.patch('/users/password', data),
};

export const storesApi = {
  getAll: (params) => api.get('/stores', { params }),
  getOne: (id) => api.get(`/stores/${id}`),
  create: (data) => api.post('/stores', data),
  getOwnerDashboard: () => api.get('/stores/owner/dashboard'),
};

export const ratingsApi = {
  create: (data) => api.post('/ratings', data),
  update: (id, data) => api.patch(`/ratings/${id}`, data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  createUser: (data) => api.post('/admin/users', data),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserDetail: (id) => api.get(`/admin/users/${id}`),
  getStores: (params) => api.get('/admin/stores', { params }),
};

export default api;
