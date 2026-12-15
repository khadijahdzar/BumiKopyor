// frontend/src/pages/LoginPage.jsx
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Eye, EyeOff, Leaf, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'

export default function LoginPage() {
  const { isAuthenticated, isAdmin, loginWithGoogle } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:5263/api/auth/login-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(data.message || 'Email atau password salah.')
        return
      }

      window.location.href = '/'
    } catch {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 md:px-8 md:pb-20 md:pt-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_12px_48px_rgba(17,59,36,0.08)] lg:grid-cols-2">
        <section className="relative isolate flex min-h-[270px] items-end overflow-hidden bg-[#0d2e1c] p-6 sm:min-h-[340px] sm:p-9 lg:min-h-[620px] lg:p-10">
          <img
            src="/assets/slide-show-logindaftar.jpeg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-contain"
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0d2e1c]/95 via-[#0d2e1c]/50 to-[#0d2e1c]/15" />

          <div className="max-w-md text-white">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/80">
              <Leaf className="h-4 w-4" />
              BumiKopyor
            </span>

            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Senang melihatmu kembali.
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
              Temukan kopyor asli Pati dan produk pilihan langsung dari petani mitra.
            </p>
          </div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center px-6 py-9 sm:px-10 lg:px-12"
        >
          <div className="mx-auto w-full max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">
              Akun BumiKopyor
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
              Selamat Datang Kembali
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Masuk untuk melanjutkan menjelajahi produk dan kebun mitra.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Email
                </label>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F7F9F6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#14452B] focus:bg-white focus:ring-2 focus:ring-[#14452B]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Kata sandi
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Kata sandi"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F7F9F6] py-3 pl-10 pr-12 text-sm outline-none transition focus:border-[#14452B] focus:bg-white focus:ring-2 focus:ring-[#14452B]/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:text-[#14452B]"
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                  >
                    {showPassword
                      ? <EyeOff className="h-4 w-4" />
                      : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#113B24] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Memproses...' : 'Masuk'}

                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              ATAU
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <GoogleAuthButton
              label="Lanjutkan dengan Google"
              onGoogleAuth={loginWithGoogle}
            />

            <p className="mt-4 text-center text-[11px] leading-relaxed text-gray-400">
              Login email dan kata sandi belum terhubung. Login Google
              menggunakan verifikasi dari backend BumiKopyor.
            </p>

            <p className="mt-6 text-center text-sm text-gray-500">
              Belum punya akun?{' '}
              <Link
                to="/daftar"
                className="font-semibold text-[#14452B] hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  )
}