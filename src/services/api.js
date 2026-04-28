import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Automatically inject JWT into every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle Token Expiry (401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // Only redirect if not already on the landing page to avoid loops
      if (window.location.pathname !== '/') {
        window.location.href = '/'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export const register = (username, password) => api.post('/auth/register', { username, password })
export const login = (username, password) => {
  const params = new URLSearchParams()
  params.append('username', username)
  params.append('password', password)
  return api.post('/auth/login', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
}

// Health / Stats
export const getHealth = () => api.get('/health')
export const fetchThreads = () => api.get('/query/threads')
export const getThreadHistory = (tid) => api.get(`/query/threads/${tid}`)
export const deleteThread = (tid) => api.delete(`/query/threads/${tid}`)
export const getStats = () => api.get('/stats')

// Ingest
export const ingestFile = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/ingest/file', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
export const resetDatabase = () => api.post('/ingest/reset')

// Query
export const runQuery = (query, threadId = 'default') => api.post('/query', { query, thread_id: threadId })

// Blacklist
export const getBlacklist = () => api.get('/blacklist')
export const addBlacklistEntry = (term, description = '') =>
  api.post('/blacklist', { term, description })
export const deleteBlacklistEntry = (id) => api.delete(`/blacklist/${id}`)

// Actions
export const sendEmail = (data) => api.post('/action/email', data)
export const createTask = (data) => api.post('/action/task', data)
export const scheduleMeeting = (data) => api.post('/action/schedule', data)

// Integrations
export const fetchGmail = (limit = 5) => api.post(`/integrations/gmail/fetch?limit=${limit}`)
export const fetchZoom = (limit = 3) => api.post(`/integrations/zoom/fetch?limit=${limit}`)
export const configureIntegration = (data) => api.post('/integrations/configure', data)

export default api
