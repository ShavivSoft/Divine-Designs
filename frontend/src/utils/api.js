import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => API.put('/auth/change-password', data),
  getNotifications: () => API.get('/auth/notifications'),
  markNotificationRead: (id) => API.put(`/auth/notifications/${id}`),
};

// Products
export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getFeatured: () => API.get('/products/featured'),
  getOne: (id) => API.get(`/products/${id}`),
  getMine: () => API.get('/products/seller/mine'),
  create: (data) => API.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => API.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => API.delete(`/products/${id}`),
  addReview: (id, data) => API.post(`/products/${id}/reviews`, data),
};

// Orders
export const orderAPI = {
  create: (data) => API.post('/orders', data),
  getMine: () => API.get('/orders/mine'),
  getSellerOrders: () => API.get('/orders/seller'),
  getAll: (params) => API.get('/orders', { params }),
  getOne: (id) => API.get(`/orders/${id}`),
  pay: (id, data) => API.put(`/orders/${id}/pay`, data),
  updateStatus: (id, data) => API.put(`/orders/${id}/status`, data),
  openDispute: (id, data) => API.put(`/orders/${id}/dispute`, data),
  resolveDispute: (id) => API.put(`/orders/${id}/resolve-dispute`),
};

// Cart
export const cartAPI = {
  get: () => API.get('/cart'),
  add: (data) => API.post('/cart', data),
  update: (itemId, data) => API.put(`/cart/${itemId}`, data),
  remove: (itemId) => API.delete(`/cart/${itemId}`),
  clear: () => API.delete('/cart'),
};

// Users
export const userAPI = {
  getAll: (params) => API.get('/users', { params }),
  getOne: (id) => API.get(`/users/${id}`),
  updateStatus: (id, data) => API.put(`/users/${id}/status`, data),
  delete: (id) => API.delete(`/users/${id}`),
  approveProduct: (id, data) => API.put(`/users/products/${id}/approve`, data),
  getAllProducts: (params) => API.get('/users/products/all', { params }),
  getAnalytics: () => API.get('/users/analytics'),
  getSellerAnalytics: () => API.get('/users/seller-analytics'),
  toggleWishlist: (productId) => API.put(`/users/wishlist/${productId}`),
  getWishlist: () => API.get('/users/wishlist'),
};

// Payment
export const paymentAPI = {
  createIntent: (data) => API.post('/payment/create-intent', data),
  confirm: (data) => API.post('/payment/confirm', data),
};

export default API;
