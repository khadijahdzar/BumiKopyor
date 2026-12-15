// frontend/src/pages/RegisterPage.jsx
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Leaf, Lock, Mail, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'

export default function RegisterPage() {
  const { isAuthenticated, isAdmin, loginWithGoogle } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi belum cocok.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch('http://localhost:5263/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(data.message || 'Pendaftaran gagal. Silakan coba lagi.')
        return
      }

      window.location.href = '/'
    } catch {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
    } finally {
      setIsSubmitting(false)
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
              Tumbuh bersama kopyor lokal.
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
              Bergabung untuk mengenal hasil kebun dan produk unggulan dari petani mitra Pati.
            </p>
          </div>
        </section>

        <section className="flex items-center px-6 py-9 sm:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">
              Akun BumiKopyor
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
              Bergabung dengan BumiKopyor
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              Buat akun untuk mulai menjelajahi produk dan kebun mitra.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="register-name" className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Nama lengkap
                </label>

                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Nama lengkap"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F7F9F6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#14452B] focus:bg-white focus:ring-2 focus:ring-[#14452B]/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Email
                </label>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="register-email"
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
                <label htmlFor="register-password" className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Kata sandi
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Buat kata sandi"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F7F9F6] py-3 pl-10 pr-12 text-sm outline-none transition focus:border-[#14452B] focus:bg-white focus:ring-2 focus:ring-[#14452B]/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:text-[#14452B]"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword
                      ? <EyeOff className="h-4 w-4" />
                      : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="mb-1.5 block text-xs font-semibold text-gray-700">
                  Konfirmasi kata sandi
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    id="register-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Ulangi kata sandi"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F7F9F6] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#14452B] focus:bg-white focus:ring-2 focus:ring-[#14452B]/15"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-gray-600">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#14452B]"
                />

                <span>
                  Saya menyetujui{' '}
                  <Link
                    to="/syarat-ketentuan"
                    className="font-semibold text-[#14452B] underline underline-offset-2"
                  >
                    Syarat & Ketentuan
                  </Link>
                  {' '}dan{' '}
                  <Link
                    to="/kebijakan-privasi"
                    className="font-semibold text-[#14452B] underline underline-offset-2"
                  >
                    Kebijakan Privasi
                  </Link>.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452B] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#113B24]"
              >
                Daftar <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-gray-400">
              <span className="h-px flex-1 bg-gray-200" />
              ATAU
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <GoogleAuthButton
              label="Daftar dengan Google"
              onGoogleAuth={loginWithGoogle}
            />

            <p className="mt-6 text-center text-sm text-gray-500">
              Sudah punya akun?{' '}
              <Link
                to="/masuk"
                className="font-semibold text-[#14452B] hover:underline"
              >
                Masuk
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}