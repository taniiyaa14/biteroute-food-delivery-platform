const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://127.0.0.1:8000/ws';

const TOKEN_KEY = 'biteroute_api_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const wsUrl = (path) => {
  const token = getToken();
  const separator = path.includes('?') ? '&' : '?';
  return `${WS_BASE_URL}${path}${token ? `${separator}token=${encodeURIComponent(token)}` : ''}`;
};

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message = payload?.detail || payload?.non_field_errors?.[0] || payload?.email?.[0] || payload?.username?.[0] || 'Request failed.';
    throw new Error(message);
  }

  return payload;
}

export const authApi = {
  login: (email, password) => apiRequest('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  signup: (data) => apiRequest('/auth/signup/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  me: () => apiRequest('/auth/me/'),
};

export const deliveryApi = {
  vendors: () => apiRequest('/vendors/'),
  menuItems: (vendorId) => apiRequest(`/menu-items/${vendorId ? `?vendor=${vendorId}` : ''}`),
  orders: () => apiRequest('/orders/'),
  activeOrder: () => apiRequest('/orders/active/'),
  placeOrder: (data) => apiRequest('/orders/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  vendorAccept: (orderId) => apiRequest(`/orders/${orderId}/vendor_accept/`, { method: 'POST' }),
  driverAccept: (orderId) => apiRequest(`/orders/${orderId}/driver_accept/`, { method: 'POST' }),
  pickedUp: (orderId) => apiRequest(`/orders/${orderId}/picked_up/`, { method: 'POST' }),
  delivered: (orderId) => apiRequest(`/orders/${orderId}/delivered/`, { method: 'POST' }),
  vendorMenu: () => apiRequest('/vendor/menu-items/'),
  createVendorMenuItem: (data) => apiRequest('/vendor/menu-items/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateVendorMenuItem: (id, data) => apiRequest(`/vendor/menu-items/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }),
};

export const adminApi = {
  dashboard: () => apiRequest('/admin/dashboard/'),
  users: () => apiRequest('/admin/users/'),
  createVendor: (data) => apiRequest('/admin/users/create_vendor/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  createDriver: (data) => apiRequest('/admin/users/create_driver/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  createMenuItem: (data) => apiRequest('/admin/menu-items/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};
