import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'
import AuthPageLayout from '../components/AuthPageLayout'

export default function LoginPage() {
  const { isAuthenticated, isAdmin, signInWithGoogle, signInWithPassword } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/profil'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInWithPassword(email, password)
    } catch (authError) {
      setError(authError.message || 'Login gagal. Periksa kembali email dan kata sandi.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleAuth = async (credential) => {
    setError('')
    try {
      await signInWithGoogle(credential)
      return true
    } catch (authError) {
      setError(authError.message || 'Login Google gagal. Silakan coba kembali.')
      return false
    }
  }

  return (
    <AuthPageLayout activeTab="login">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Akun BumiKopyor</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">Selamat Datang Kembali</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Masuk untuk melanjutkan menjelajahi produk dan kebun mitra.
            </p>

            <div className="mt-6">
              <GoogleAuthButton label="Masuk dengan Google" onGoogleAuth={handleGoogleAuth} />
            </div>

            <div className="my-5 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              ATAU
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-gray-700">Email</label>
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
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-gray-700">Kata sandi</label>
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
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#113B24] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Memproses...' : 'Masuk'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              Belum punya akun? <Link to="/daftar" className="font-semibold text-[#14452B] hover:underline">Daftar</Link>
            </p>
      </motion.div>
    </AuthPageLayout>
  )
}
