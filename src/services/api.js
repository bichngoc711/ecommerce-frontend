import axios from 'axios';

const AUTH_URL = 'http://localhost:8001/api';
const PRODUCT_URL = 'http://localhost:8003/api';
const CART_URL = 'http://localhost:8004/api';
const ORDER_URL = 'http://localhost:8005/api';
const AI_URL = 'http://localhost:5000';

// ============ AUTH API ============
export const authAPI = {
  register: (data) => axios.post(`${AUTH_URL}/auth/register`, data),
  login: (data) => axios.post(`${AUTH_URL}/auth/login`, data),
  profile: () => axios.get(`${AUTH_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  updateProfile: (data) => axios.put(`${AUTH_URL}/auth/profile`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  })
};

// ============ PRODUCT API ============
export const productAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `${PRODUCT_URL}/products/${queryString ? '?' + queryString : ''}`;
    return axios.get(url);
  },
  getOne: (id) => axios.get(`${PRODUCT_URL}/products/${id}/`),
  search: (q) => axios.get(`${PRODUCT_URL}/products/search/?q=${encodeURIComponent(q)}`),
  getCategories: () => axios.get(`${PRODUCT_URL}/categories/`),
  create: (data) => axios.post(`${PRODUCT_URL}/products/`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  update: (id, data) => axios.patch(`${PRODUCT_URL}/products/${id}/`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  delete: (id) => axios.delete(`${PRODUCT_URL}/products/${id}/`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  })
};

// ============ CART API ============
export const cartAPI = {
  get: () => axios.get(`${CART_URL}/cart`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  add: (data) => axios.post(`${CART_URL}/cart/items`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  update: (productId, data) => axios.put(`${CART_URL}/cart/items/${productId}`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  remove: (productId) => axios.delete(`${CART_URL}/cart/items/${productId}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  clear: () => axios.post(`${CART_URL}/cart/clear`, {}, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  })
};

// ============ ORDER API ============
export const orderAPI = {
  getMyOrders: () => axios.get(`${ORDER_URL}/orders`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  getOrder: (orderId) => axios.get(`${ORDER_URL}/orders/${orderId}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  }),
  create: (data) => axios.post(`${ORDER_URL}/orders`, data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  })
};

// ============ AI API ============
export const aiAPI = {
  recommend: (limit = 6) => axios.post(`${AI_URL}/recommend`, { limit }),
  chat: (message, userId = '80175') => axios.post(`${AI_URL}/chat`, { message, user_id: userId }),
  search: (query, limit = 20) => axios.get(`${AI_URL}/search`, { params: { q: query, limit } }),
  similarProducts: (productId, limit = 6) => axios.get(`${AI_URL}/recommend/similar/${productId}`, { params: { limit } }),
  predict: (customerId) => axios.get(`${AI_URL}/predict/${customerId}`)
};

export default axios;