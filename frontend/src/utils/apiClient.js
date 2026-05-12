// API client utility for making requests to the backend
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 responses globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ========== AUTH ENDPOINTS ==========
export const auth = {
  signup: (email, password, name) =>
    apiClient.post('/auth/signup', { email, password, name }),
  
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  
  getCurrentUser: () =>
    apiClient.get('/auth/me'),
  
  logout: () =>
    apiClient.post('/auth/logout'),
}

// ========== ANALYTICS ENDPOINTS ==========
export const analytics = {
  getToday: () =>
    apiClient.get('/analytics/today'),
  
  getPeakHours: () =>
    apiClient.get('/analytics/peak-hours'),
  
  getDemographics: () =>
    apiClient.get('/analytics/demographics'),
  
  getDateRange: (startDate, endDate) =>
    apiClient.get('/analytics/date-range', {
      params: { startDate, endDate },
    }),
  
  getSummary: () =>
    apiClient.get('/analytics/summary'),
}

// ========== VISION ENDPOINTS ==========
export const vision = {
  getLogs: (params = {}) =>
    apiClient.get('/vision/logs', { params }),
  
  getLog: (id) =>
    apiClient.get(`/vision/logs/${id}`),
}

export default apiClient
