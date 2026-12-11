import { createContext, useContext, useMemo, useState, useCallback } from 'react'

const AuthContext = createContext(null)

const DEMO_PUBLIC_USER = {
  id: 'u1',
  name: 'Pengunjung',
  email: 'user@bumikopyor.id',
  role: 'user',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const login = useCallback(() => {
    // BACKEND TODO:
    // Authenticate credentials with the server, create a secure session, and use only the server-verified user role.
    setUser(DEMO_PUBLIC_USER)
  }, [])

  // BACKEND TODO:
  // Revoke the server session/refresh token and expire its secure cookie before clearing local authentication state.
  const logout = useCallback(() => {
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isUser: user?.role === 'user',
      login,
      logout,
    }),
    [user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
