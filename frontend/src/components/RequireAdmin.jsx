import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAdmin() {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  // BACKEND TODO: Verify session/role, protect every admin API, secure cookies, and revalidate expiry plus 401/403 responses.
  if (!isAuthenticated) {
    return <Navigate to="/admin/masuk" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
