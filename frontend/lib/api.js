import axios from 'axios';

const DEFAULT_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const API_URL = (typeof window !== 'undefined' && DEFAULT_API_URL.includes('localhost') && window.location.hostname !== 'localhost')
  ? `${window.location.protocol}//${window.location.hostname}:5000/api`
  : DEFAULT_API_URL;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token if stored
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('viewbite_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('viewbite_token');
      localStorage.removeItem('viewbite_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/updateprofile', data),
  changePassword: (data) => api.put('/auth/changepassword', data),
};

// Restaurant
export const restaurantAPI = {
  getMy: () => api.get('/restaurants/my'),
  updateMy: (data) => api.put('/restaurants/my', data),
  getPublic: (id) => api.get(`/restaurants/${id}/public`),
  // Admin
  getAll: (params) => api.get('/restaurants', { params }),
  approve: (id, approve) => api.put(`/restaurants/${id}/approve`, { approve }),
  feature: (id, featured) => api.put(`/restaurants/${id}/featured`, { featured }),
};

// Menu
export const menuAPI = {
  getItems: (restaurantId, params) => api.get(`/menu/${restaurantId}`, { params }),
  getItem: (id) => api.get(`/menu/item/${id}`),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
  toggle: (id) => api.patch(`/menu/${id}/toggle`),
  trackArView: (id) => api.post(`/menu/item/${id}/ar-view`),
  // Categories
  getCategories: (restaurantId) => api.get(`/menu/categories/${restaurantId}`),
  createCategory: (data) => api.post('/menu/categories', data),
  updateCategory: (id, data) => api.put(`/menu/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/menu/categories/${id}`),
};

// Upload
export const uploadAPI = {
  image: (formData) => api.post('/upload/image', formData),
  model: (formData) => api.post('/upload/model', formData),
  logo: (formData) => api.post('/upload/logo', formData),
  delete: (publicId) => api.delete('/upload', { data: { publicId } }),
};

// QR
export const qrAPI = {
  generate: (restaurantId) => api.get(`/qr/${restaurantId}`),
  download: (restaurantId) => `${API_URL}/qr/${restaurantId}/download`,
  track: (restaurantId) => api.post('/qr/track', { restaurantId }),
};

// Analytics
export const analyticsAPI = {
  get: (restaurantId, params) => api.get(`/analytics/${restaurantId}`, { params }),
  platform: () => api.get('/analytics/platform'),
};

// Subscription
export const subscriptionAPI = {
  getMy: () => api.get('/subscription/my'),
  upgrade: (plan) => api.post('/subscription/upgrade', { plan }),
  getAll: () => api.get('/subscription/all'),
};

// Admin
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (id) => api.put(`/admin/users/${id}/toggle`),
  getRestaurants: (params) => api.get('/admin/restaurants', { params }),
  approveRestaurant: (id, approve) => api.put(`/admin/restaurants/${id}/approve`, { approve }),
  featureRestaurant: (id, featured) => api.put(`/admin/restaurants/${id}/featured`, { featured }),
  getAnalytics: () => api.get('/admin/analytics'),
  getTickets: (params) => api.get('/admin/tickets', { params }),
  updateTicket: (id, data) => api.put(`/admin/tickets/${id}`, data),
  getSubscriptions: () => api.get('/subscription/all'),
};

export default api;
