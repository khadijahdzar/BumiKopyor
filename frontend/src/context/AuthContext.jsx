import { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react'
import { apiRequest } from '../utils/apiClient'

const AuthContext = createContext(null)

function getApiBaseUrl() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()
  if (!apiBaseUrl) {
    throw new Error('VITE_API_BASE_URL belum dikonfigurasi.')
  }
  return apiBaseUrl.replace(/\/+$/, '')
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    const restoreSession = async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
          credentials: 'include',
          signal: controller.signal,
        })

        if (response.status === 401) return

        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.message || 'Sesi tidak dapat diperiksa.')
        }
        if (!result.user?.role) {
          throw new Error('Respons sesi dari backend tidak valid.')
        }

        if (active) setUser(result.user)
      } catch (error) {
        if (active) {
          setUser(null)
          setAuthError(error.message || 'Sesi tidak dapat diperiksa.')
        }
      } finally {
        if (active) setIsAuthLoading(false)
      }
    }

    restoreSession()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const signInWithGoogle = useCallback(async (credential) => {
    if (!credential) {
      throw new Error('Google tidak mengembalikan kredensial.')
    }

    setAuthError('')
    const apiBaseUrl = getApiBaseUrl()
    const csrfResponse = await fetch(`${apiBaseUrl}/api/auth/csrf`, {
      credentials: 'include',
    })
    const csrfResult = await csrfResponse.json()
    if (!csrfResponse.ok) {
      throw new Error(csrfResult.message || 'Token perlindungan login gagal diperoleh.')
    }
    if (!csrfResult.token) {
      throw new Error('Backend tidak mengembalikan token perlindungan login.')
    }

    const response = await fetch(`${apiBaseUrl}/api/auth/google`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfResult.token,
      },
      body: JSON.stringify({ credential }),
    })

    const result = await response.json()
    if (!response.ok) {
      throw new Error(result.message || 'Login Google gagal.')
    }
    if (!result.user?.role) {
      throw new Error('Respons login Google dari backend tidak valid.')
    }

    setUser(result.user)
    setAuthError('')
    return result.user
  }, [])

  const signInWithPassword = useCallback(async (email, password) => {
    setAuthError('')
    const result = await apiRequest('/api/auth/login-user', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })

    if (!result.user?.role) {
      throw new Error('Respons login dari backend tidak valid.')
    }

    setUser(result.user)
    return result.user
  }, [])

  const signUpWithPassword = useCallback(async (name, email, phone, password) => {
    setAuthError('')
    const result = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password }),
    })

    if (!result.user?.role) {
      throw new Error('Respons pendaftaran dari backend tidak valid.')
    }

    setUser(result.user)
    return result.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' })
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isUser: user?.role === 'user',
      isAuthLoading,
      authError,
      signInWithGoogle,
      signInWithPassword,
      signUpWithPassword,
      logout,
    }),
    [user, isAuthLoading, authError, signInWithGoogle, signInWithPassword, signUpWithPassword, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
