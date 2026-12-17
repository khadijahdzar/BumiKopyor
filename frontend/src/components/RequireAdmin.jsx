import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAdmin() {
  const { isAuthenticated, isAdmin, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) {
    return <div role="status" className="mx-auto max-w-7xl px-5 py-10 text-sm text-gray-500">Memeriksa sesi...</div>
  }

  // BACKEND TODO:
  // Validate session and admin role on every protected API request; use secure HttpOnly cookies and enforce expiry/401/403 server-side.
  if (!isAuthenticated) {
    return <Navigate to="/admin/masuk" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
