const LIVE_API_URL = 'https://apparel-ecommerce.onrender.com/api';
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : LIVE_API_URL);

async function request(path, options = {}) {
  if (!API_URL) {
    throw new Error('API is not configured. Set VITE_API_URL to the deployed backend API URL and redeploy the frontend.');
  }
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

export const api = {
  products: (params = '') => request(`/products${params}`),
  product: (id) => request(`/products/${id}`),
  categories: () => request('/categories'),
  createCategory: (body, token) => request('/categories', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  updateCategory: (id, body, token) => request(`/categories/${id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  deleteCategory: (id, token) => request(`/categories/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  productReviews: (productId, params = '') => request(`/reviews/products/${productId}${params}`),
  addReview: (productId, body, token) => request(`/reviews/products/${productId}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  updateReview: (reviewId, body, token) => request(`/reviews/${reviewId}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  deleteReview: (reviewId, token) => request(`/reviews/${reviewId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  health: () => request('/health'),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: (token) => request('/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } }),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  me: (token) => request('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
  updateProfile: (body, token) => request('/auth/profile', { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  changePassword: (body, token) => request('/auth/change-password', { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  paymentOrder: (body, token) => request('/payments/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  paymentVerify: (body, token) => request('/payments/verify', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  testOrder: (body, token) => request('/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  cart: (token) => request('/cart', { headers: { Authorization: `Bearer ${token}` } }),
  addCartItem: (body, token) => request('/cart', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  updateCartItem: (itemId, body, token) => request(`/cart/${itemId}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  removeCartItem: (itemId, token) => request(`/cart/${itemId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  clearCart: (token) => request('/cart', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  wishlist: (token) => request('/wishlist', { headers: { Authorization: `Bearer ${token}` } }),
  addWishlist: (productId, token) => request('/wishlist', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ productId }) }),
  removeWishlist: (productId, token) => request(`/wishlist/${productId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  myOrders: (token) => request('/orders/my-orders', { headers: { Authorization: `Bearer ${token}` } }),
  contactMessage: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  adminDashboard: (token) => request('/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
  adminUsers: (token) => request('/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
  adminOrders: (token) => request('/admin/orders', { headers: { Authorization: `Bearer ${token}` } }),
  adminProducts: (token, params = '') => request(`/admin/products${params}`, { headers: { Authorization: `Bearer ${token}` } }),
  adminAnalytics: (token) => request('/admin/analytics', { headers: { Authorization: `Bearer ${token}` } }),
  createProduct: (body, token) => request('/products', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  updateProduct: (id, body, token) => request(`/products/${id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(body) }),
  archiveProduct: (id, token) => request(`/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  updateOrderStatus: (id, status, token) => request(`/admin/orders/${id}/status`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) }),
  updateMessageStatus: (id, status, token) => request(`/admin/messages/${id}/status`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) }),
  adminMessages: (token) => request('/admin/messages', { headers: { Authorization: `Bearer ${token}` } }),
};
