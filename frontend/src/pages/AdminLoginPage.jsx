import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Shield, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'

export default function AdminLoginPage() {
  const { isAdmin, isAuthLoading, authError, signInWithGoogle } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  if (isAuthLoading) {
    return <div role="status" className="mx-auto max-w-2xl px-5 py-12 text-sm text-gray-500">Memeriksa sesi...</div>
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />
  }

  const handleGoogleAuth = async (credential) => {
    setError('')
    try {
      const signedInUser = await signInWithGoogle(credential)
      if (signedInUser.role !== 'admin') {
        setError('Akun Google ini belum memiliki akses administrator.')
        return false
      }
      const requestedPath = location.state?.from?.pathname
      navigate(requestedPath?.startsWith('/admin') ? requestedPath : '/admin', { replace: true })
      return true
    } catch (authError) {
      setError(authError.message || 'Login Google gagal. Silakan coba kembali.')
      return false
    }
  }

  const visibleError = error || authError

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-5 py-12 md:px-8">
      <section className="w-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B]">
          <Shield className="h-6 w-6" />
        </span>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Akses khusus</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24]">Login Administrator</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Masuk menggunakan akun Google yang telah diizinkan sebagai administrator.
        </p>
        <div className="mt-6">
          <GoogleAuthButton label="Masuk dengan Google" onGoogleAuth={handleGoogleAuth} />
        </div>
        {visibleError && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {visibleError}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-gray-500">
          Backend memverifikasi token Google dan menentukan role admin. Endpoint admin tetap wajib memeriksa sesi dan role tersebut.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#14452B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#113B24]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </section>
    </div>
  )
}
