import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAdmin() {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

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
