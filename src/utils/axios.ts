import axios from 'axios'
import { buildLoginUrl } from '@/lib/authRedirect'

// Backend API Base URL - use environment variable or default to localhost
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      config.headers.Authorization = token
    }
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

function isCanceledRequest(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const err = error as { code?: string; name?: string; message?: string }
  return (
    err.code === 'ERR_CANCELED'
    || err.name === 'CanceledError'
    || err.name === 'AbortError'
    || err.message === 'canceled'
  )
}

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Navigation / React Query cancel — not a backend outage
    if (isCanceledRequest(error) || axios.isCancel?.(error)) {
      return Promise.reject(error)
    }

    // Real connection failures only
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      const errorMessage = `Cannot reach backend at ${API_BASE_URL || '(missing NEXT_PUBLIC_BACKEND_URL)'}. Check that the API is running.`
      console.error(errorMessage)
      return Promise.reject(new Error(errorMessage))
    }

    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        const pathname = window.location.pathname
        const search = window.location.search
        const isAdminLoginPage = pathname.includes('/admin/login')
        const isStoreLoginPage =
          pathname === '/account' ||
          pathname === '/account/register' ||
          pathname === '/account/forgot-password'

        localStorage.removeItem('token')
        localStorage.removeItem('admin_user')

        if (!isAdminLoginPage && !isStoreLoginPage) {
          window.location.href = buildLoginUrl(`${pathname}${search}`)
        }
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient
