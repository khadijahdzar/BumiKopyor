// frontend/src/components/RequireAdmin.jsx
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RequireAdmin() {
  const { isAuthenticated, isAdmin, isLoading } = useAuth()
  const location = useLocation()

  // Tunggu backend memeriksa sesi terlebih dahulu.
  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-gray-500">
          Memeriksa akses administrator...
        </p>
      </div>
    )
  }

  // Belum login.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/masuk"
        replace
        state={{ from: location }}
      />
    )
  }

  // Sudah login tetapi bukan admin.
  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}