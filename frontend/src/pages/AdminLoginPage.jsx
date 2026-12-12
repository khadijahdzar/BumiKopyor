// frontend/src/pages/AdminLoginPage.jsx
import { useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom'

import { Shield, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminLoginPage() {
  const { isAdmin, isLoading, login } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Tunggu pemeriksaan sesi selesai.
  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-5">
        <p className="text-sm text-gray-500">
          Memeriksa sesi administrator...
        </p>
      </div>
    )
  }

  // Jika sudah menjadi admin, langsung menuju dashboard.
  if (isAdmin) {
    return <Navigate to="/admin" replace />
  }

  // Proses login.
  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setIsSubmitting(true)

    try {
      await login(email, password)

      const from = location.state?.from

      const destination =
        from?.pathname?.startsWith('/admin')
          ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
          : '/admin'

      navigate(destination, { replace: true })
    } catch (err) {
      setError(
        err.message || 'Terjadi kesalahan saat melakukan login.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-5 py-12 md:px-8">
      <section className="w-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">

        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B]">
          <Shield className="h-6 w-6" />
        </span>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">
          Akses khusus
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24]">
          Login Administrator
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Masuk menggunakan akun administrator untuk mengelola
          produk dan konten BumiKopyor.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">

          {/* Email */}
          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-sm font-semibold text-[#294936]"
            >
              Email Administrator
            </label>

            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Masukkan email admin"
              autoComplete="username"
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#65a30d] focus:ring-2 focus:ring-[#65a30d]/20 disabled:bg-gray-50"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-sm font-semibold text-[#294936]"
            >
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#65a30d] focus:ring-2 focus:ring-[#65a30d]/20 disabled:bg-gray-50"
            />
          </div>

          {/* Pesan kesalahan */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Tombol login */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center rounded-xl bg-[#14452B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#113B24] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Memproses...' : 'Login Administrator'}
          </button>

        </form>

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