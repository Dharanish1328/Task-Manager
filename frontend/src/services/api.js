import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle specific error codes
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear local storage and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          toast.error('Session expired. Please login again.');
          break;
        case 403:
          toast.error('You do not have permission to perform this action');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 422:
          // Validation error
          const errors = error.response.data.detail;
          if (Array.isArray(errors)) {
            errors.forEach(err => {
              toast.error(`${err.loc.join('.')}: ${err.msg}`);
            });
          } else {
            toast.error(errors.message || 'Validation error');
          }
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(error.response.data?.detail || 'An error occurred');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Tasks API
export const tasksAPI = {
  getAll: (params = {}) => api.get('/tasks/', { params }),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks/', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
  getStages: (taskId) => api.get(`/tasks/${taskId}/stages`),
  updateStage: (stageId, data) => api.put(`/tasks/stages/${stageId}`, data),
};

// Reports API
export const reportsAPI = {
  getDashboard: () => api.get('/reports/dashboard'),
  getStageProgress: () => api.get('/reports/stage-progress'),
  getDelayedTasks: () => api.get('/reports/delayed-tasks'),
  getUserPerformance: (params = {}) => api.get('/reports/user-performance', { params }),
};

// Users API (Admin only)
export const usersAPI = {
  getAll: (params = {}) => api.get('/users/', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users/', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

// Subjects API
export const subjectsAPI = {
  getAll: () => api.get('/subjects/'),
  getById: (id) => api.get(`/subjects/${id}`),
  create: (data) => api.post('/subjects/', data),
  update: (id, data) => api.put(`/subjects/${id}`, data),
  delete: (id) => api.delete(`/subjects/${id}`),
  getChapters: (subjectId) => api.get(`/subjects/${subjectId}/chapters`),
};

// Chapters API
export const chaptersAPI = {
  getAll: () => api.get('/chapters/'),
  getById: (id) => api.get(`/chapters/${id}`),
  create: (data) => api.post('/chapters/', data),
  update: (id, data) => api.put(`/chapters/${id}`, data),
  delete: (id) => api.delete(`/chapters/${id}`),
  getLessons: (chapterId) => api.get(`/chapters/${chapterId}/lessons`),
};

// Lessons API
export const lessonsAPI = {
  getAll: () => api.get('/lessons/'),
  getById: (id) => api.get(`/lessons/${id}`),
  create: (data) => api.post('/lessons/', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
};

// File Upload API
export const uploadAPI = {
  uploadStageFile: (taskId, stageId, stageName, file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('stage_name', stageName);
    return api.post(`/upload/task/${taskId}/stage/${stageId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteFile: (filePath) => api.delete('/upload/', { data: { file_path: filePath } }),
};

export default api;