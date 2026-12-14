// frontend/src/context/AuthContext.jsx
import {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useEffect
} from 'react'

const AuthContext = createContext(null)

const API_BASE_URL = 'http://localhost:5263'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Login administrator melalui backend.
  const login = useCallback(async (email, password) => {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password
        })
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      throw new Error(
        data?.message || 'Login gagal. Periksa kembali email dan password.'
      )
    }

    if (!data?.user) {
      throw new Error('Respons login dari server tidak valid.')
    }

    setUser(data.user)

    return data.user
  }, [])

  // Login pengguna biasa menggunakan Google.
  const loginWithGoogle = useCallback(async (credential) => {
    if (!credential) {
      throw new Error('Google ID Token tidak tersedia.')
    }

    // Ambil token CSRF dari backend.
    const csrfResponse = await fetch(
      `${API_BASE_URL}/api/auth/csrf`,
      {
        method: 'GET',
        credentials: 'include'
      }
    )

    const csrfData = await csrfResponse.json().catch(() => null)

    if (!csrfResponse.ok || !csrfData?.token) {
      throw new Error(
        csrfData?.message || 'Gagal mempersiapkan keamanan login.'
      )
    }

    // Kirim Google ID Token ke backend.
    const response = await fetch(
      `${API_BASE_URL}/api/auth/google`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfData.token
        },
        credentials: 'include',
        body: JSON.stringify({
          credential
        })
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      throw new Error(
        data?.message || 'Login Google gagal.'
      )
    }

    if (!data?.user) {
      throw new Error('Respons login Google dari server tidak valid.')
    }

    setUser(data.user)

    return true
  }, [])

  // Memulihkan sesi ketika halaman di-refresh.
  useEffect(() => {
    let isActive = true

    const restoreSession = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            method: 'GET',
            credentials: 'include'
          }
        )

        if (!response.ok) {
          if (isActive) {
            setUser(null)
          }

          return
        }

        const data = await response.json()

        if (isActive) {
          setUser(data.user ?? null)
        }
      } catch {
        if (isActive) {
          setUser(null)
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      isActive = false
    }
  }, [])

  // Logout melalui backend.
  const logout = useCallback(async () => {
    try {
      await fetch(
        `${API_BASE_URL}/api/auth/logout`,
        {
          method: 'POST',
          credentials: 'include'
        }
      )
    } catch {
      // Status lokal tetap dibersihkan jika server tidak dapat dihubungi.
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
      isLoading,
      login,
      loginWithGoogle,
      logout,
    }),
    [user, isLoading, login, loginWithGoogle, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider')
  }

  return ctx
}