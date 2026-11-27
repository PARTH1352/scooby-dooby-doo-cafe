import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL || '/api';
const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token automatically if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('scooby_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  adminLogin: (payload) => api.post('/auth/admin-login', payload),
  me: () => api.get('/auth/me')
};

export const menuAPI = {
  getCategories: () => api.get('/menu/categories'),
  getAll: (params = {}) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`)
};

export const orderAPI = {
  create: (payload) => api.post('/orders', payload),
  getMyOrders: () => api.get('/orders')
};

export const reservationAPI = {
  create: (payload) => api.post('/reservations', payload),
  getMyReservations: () => api.get('/reservations')
};

export const contactAPI = {
  submit: (payload) => api.post('/contact', payload),
  subscribeNewsletter: (email) => api.post('/contact/newsletter', { email })
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  createMenuItem: (payload) => api.post('/admin/menu', payload),
  updateMenuItem: (id, payload) => api.put(`/admin/menu/${id}`, payload),
  deleteMenuItem: (id) => api.delete(`/admin/menu/${id}`),
  getOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  getReservations: () => api.get('/admin/reservations'),
  updateReservationStatus: (id, status) =>
    api.put(`/admin/reservations/${id}/status`, { status }),
  getCustomers: () => api.get('/admin/customers'),
  getMessages: () => api.get('/admin/messages'),
  toggleMessageRead: (id) => api.put(`/admin/messages/${id}/read`),
  deleteMessage: (id) => api.delete(`/admin/messages/${id}`)
};

export default api;
