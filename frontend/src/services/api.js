// API Configuration & Base URL Normalization
const BACKEND_PORT = 5000;
const DEFAULT_API_BASE = `http://localhost:${BACKEND_PORT}/api`;

function getBaseUrl() {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim();
  if (!envUrl) {
    return DEFAULT_API_BASE;
  }
  const clean = envUrl.replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
}

export const API_BASE_URL = getBaseUrl();

/**
 * Constructs the absolute API URL guaranteed to match backend `/api/...` routes.
 * Handles both `/api/auth/login` and `/auth/login` input formats consistently.
 */
export function buildUrl(endpoint) {
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }

  // Ensure leading slash
  let path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  // If path already starts with /api/, strip the prefix so we can cleanly join to API_BASE_URL
  if (path === '/api') {
    path = '';
  } else if (path.startsWith('/api/')) {
    path = path.slice(4); // e.g. '/api/auth/login' -> '/auth/login'
  }

  // Result: API_BASE_URL ('http://localhost:5000/api') + path ('/auth/login')
  // = 'http://localhost:5000/api/auth/login'
  return `${API_BASE_URL}${path}`;
}

const getHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (includeAuth) {
    const token = localStorage.getItem('worldly_token') || localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

// Generic fetch handler with explicit console logging for verification
async function request(endpoint, options = {}) {
  const url = buildUrl(endpoint);
  const includeAuth = options.auth !== false;
  const config = {
    ...options,
    headers: {
      ...getHeaders(includeAuth),
      ...(options.headers || {}),
    },
  };

  console.info(`[WORLDLY API] ${options.method || 'GET'} ${url}`);

  try {
    const res = await fetch(url, config);
    const data = await res.json();
    if (!res.ok) {
      const errorMsg = data.message || (data.errors && data.errors[0]?.message) || `API error ${res.status}`;
      throw new Error(errorMsg);
    }
    return data;
  } catch (err) {
    console.error(`[WORLDLY API Failed] ${options.method || 'GET'} ${url}:`, err.message);
    throw err;
  }
}

// Health API
export const healthAPI = {
  check: () => request('/api/health', { auth: false }),
};

// Auth API — requests explicitly route to /api/auth/*
export const authAPI = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload), auth: false }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload), auth: false }),
  getMe: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};

// Tasks API — requests explicitly route to /api/tasks/*
export const taskAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/tasks${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/api/tasks/${id}`),
  create: (taskData) => request('/api/tasks', { method: 'POST', body: JSON.stringify(taskData) }),
  update: (id, taskData) => request(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(taskData) }),
  delete: (id) => request(`/api/tasks/${id}`, { method: 'DELETE' }),
};

// Countries API — requests explicitly route to /api/countries/*
export const countryAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/countries${query ? `?${query}` : ''}`, { auth: false });
  },
  getById: (id) => request(`/api/countries/${id}`, { auth: false }),
};

// Bookmarks API — requests explicitly route to /api/bookmarks/*
export const bookmarkAPI = {
  getAll: () => request('/api/bookmarks'),
  toggle: (countryId, notes = '') => request(`/api/bookmarks/${countryId}`, { method: 'POST', body: JSON.stringify({ notes }) }),
  remove: (countryId) => request(`/api/bookmarks/${countryId}`, { method: 'DELETE' }),
};

// Quiz API — requests explicitly route to /api/quiz/*
export const quizAPI = {
  getDaily: () => request('/api/quiz/daily', { auth: false }),
  submitAnswer: (questionId, optionId) =>
    request('/api/quiz/answer', {
      method: 'POST',
      body: JSON.stringify({ questionId, optionId }),
    }),
};
