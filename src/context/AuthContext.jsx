import { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE_URL, refreshAccessToken } from '../api/axiosInstance'
import { clearAccessToken, setAccessToken as storeAccessToken } from '../api/tokenStore'

const AuthContext = createContext(null)

// The user object is derived from the JWT claims alone — nothing about the
// session is persisted where page scripts could read it.
function userFromToken(access) {
  const raw = access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const payload = JSON.parse(atob(raw))
  return { username: payload.username, isAdmin: payload.is_staff === true }
}

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null)
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  function applyToken(access) {
    storeAccessToken(access)
    setAccessToken(access)
    setUser(userFromToken(access))
  }

  // Session bootstrap: the httpOnly refresh cookie survives reloads, the
  // in-memory access token doesn't — try one silent refresh before rendering.
  useEffect(() => {
    refreshAccessToken()
      .then(applyToken)
      .catch(() => {})
      .finally(() => setReady(true))
  }, [])

  async function login(username, password) {
    const { data } = await axios.post(
      `${API_BASE_URL}/token/`,
      { username, password },
      { withCredentials: true } // stores the httpOnly refresh cookie
    )
    applyToken(data.access)
  }

  async function logout() {
    // Server-side revocation: blacklists the refresh token and expires the
    // cookie. Local state is cleared even if the request fails.
    try {
      await axios.post(`${API_BASE_URL}/token/logout/`, {}, { withCredentials: true })
    } catch {
      /* token already dead — nothing to revoke */
    }
    clearAccessToken()
    setAccessToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ accessToken, user, login, logout }}>
      {ready ? children : null}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
