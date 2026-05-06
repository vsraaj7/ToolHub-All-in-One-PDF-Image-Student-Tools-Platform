import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('toolhub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      localStorage.removeItem('toolhub_token');
      localStorage.removeItem('toolhub_user');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePlan: (plan) => api.put('/auth/plan', { plan })
};

// PDF API
export const pdfAPI = {
  merge: (files) => {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('files', file);
    });
    return api.post('/pdf/merge', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  split: (file, ranges) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('ranges', ranges);
    return api.post('/pdf/split', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  compress: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/pdf/compress', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  jpgToPdf: (files) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    return api.post('/pdf/jpg-to-pdf', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  pdfToJpg: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/pdf/pdf-to-jpg', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Image API
export const imageAPI = {
  compress: (file, quality = 70) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('quality', quality);
    return api.post('/image/compress', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  resize: (file, width, height, fit = 'inside') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('width', width);
    formData.append('height', height);
    formData.append('fit', fit);
    return api.post('/image/resize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  convert: (file, format) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('format', format);
    return api.post('/image/convert', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  removeBackground: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/image/remove-bg', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Resume API
export const resumeAPI = {
  create: (resumeData, template = 'modern') => {
    return api.post('/resume', { resumeData, template });
  },
  getAll: () => api.get('/resume'),
  getOne: (id) => api.get(`/resume/${id}`),
  delete: (id) => api.delete(`/resume/${id}`)
};

// Payment API
export const paymentAPI = {
  createOrder: (planType) => api.post('/payment/create-order', { planType }),
  verifyPayment: (orderId, paymentId, signature, planType) =>
    api.post('/payment/verify', { orderId, paymentId, signature, planType }),
  getHistory: () => api.get('/payment/history'),
  getSubscription: () => api.get('/payment/subscription'),
  cancelSubscription: () => api.post('/payment/cancel')
};

// User API
export const userAPI = {
  getFiles: (params) => api.get('/user/files', { params }),
  getUsage: (params) => api.get('/user/usage', { params })
};

// Student Tools API
export const studentAPI = {
  calculateCGPA: (subjects) => api.post('/student/cgpa', { subjects }),
  calculateAttendance: (data) => api.post('/student/attendance', data)
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, action, value) =>
    api.put(`/admin/users/${id}`, { action, value }),
  getFiles: (params) => api.get('/admin/files', { params }),
  deleteFile: (id) => api.delete(`/admin/files/${id}`),
  getPayments: (params) => api.get('/admin/payments', { params }),
  getAnalytics: (params) => api.get('/admin/analytics', { params }),
  getToolStats: () => api.get('/admin/tool-stats'),
  triggerCleanup: () => api.post('/admin/cleanup')
};

export default api;
