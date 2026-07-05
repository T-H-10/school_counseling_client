import axios from 'axios'
import { clearAccessToken, getAccessToken, setAccessToken } from './tokenStore'

// Absolute URL in dev (http://localhost:8000); a same-origin path (/api) in
// production, where the static site proxies /api/* to the backend.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000').replace(
  /\/$/,
  ''
)

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
})

// Uses bare axios (not the instance) so a failing refresh can't loop through
// the 401 interceptor. withCredentials sends the httpOnly refresh cookie.
//
// Concurrent callers (e.g. React StrictMode's double effect invocation, or
// several 401s firing at once) share a single in-flight request instead of
// each rotating the one-time-use refresh cookie — two real requests would
// mean only one succeeds, and if the other's response is ever lost (e.g. a
// navigation aborts it after the server already rotated the token) the
// session is stuck with a stale, blacklisted cookie.
let refreshPromise = null

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = axios
    .post(`${API_BASE_URL}/token/refresh/`, {}, { withCredentials: true })
    .then(({ data }) => {
      setAccessToken(data.access)
      return data.access
    })
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const access = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${access}`
        return axiosInstance(original)
      } catch {
        clearAccessToken()
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
