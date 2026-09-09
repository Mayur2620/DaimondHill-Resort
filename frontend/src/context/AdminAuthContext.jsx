import { useCallback, useEffect, useState } from 'react'
import {
  adminLogin,
  clearAdminToken,
  getAdminToken,
  getCurrentAdmin,
  setAdminToken,
  setUnauthorizedHandler,
} from '../services/adminApi'
import { AdminAuthContext } from './useAdminAuth'

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshCount, setRefreshCount] = useState(0)

  // Never trust a token just because it's present in storage — always confirm
  // it's still valid (and the account still active) against the backend.
  // Runs on mount, and again whenever checkAuth() below bumps refreshCount.
  useEffect(() => {
    let cancelled = false

    async function verify() {
      const storedToken = getAdminToken()
      if (!storedToken) {
        if (!cancelled) {
          setAdmin(null)
          setToken(null)
          setLoading(false)
        }
        return
      }

      if (!cancelled) setLoading(true)
      try {
        const currentAdmin = await getCurrentAdmin()
        if (!cancelled) {
          setAdmin(currentAdmin)
          setToken(storedToken)
        }
      } catch {
        clearAdminToken()
        if (!cancelled) {
          setAdmin(null)
          setToken(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    verify()
    return () => {
      cancelled = true
    }
  }, [refreshCount])

  const checkAuth = useCallback(() => {
    setRefreshCount((count) => count + 1)
  }, [])

  useEffect(() => {
    // Central 401 handling: any authenticated request that comes back
    // unauthorized (expired/invalid token, deactivated admin) clears the
    // session immediately, no matter which page triggered it.
    setUnauthorizedHandler(() => {
      clearAdminToken()
      setAdmin(null)
      setToken(null)
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await adminLogin(email, password)
    setAdminToken(result.token)
    setToken(result.token)
    setAdmin(result.admin)
    return result.admin
  }, [])

  const logout = useCallback(() => {
    clearAdminToken()
    setAdmin(null)
    setToken(null)
  }, [])

  const isAuthenticated = Boolean(admin && token)

  return (
    <AdminAuthContext.Provider
      value={{ admin, token, loading, isAuthenticated, login, logout, checkAuth }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}
