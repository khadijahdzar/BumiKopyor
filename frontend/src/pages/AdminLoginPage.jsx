import { Link, Navigate } from 'react-router-dom'
import { Shield, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminLoginPage() {
  const { isAdmin } = useAuth()

  if (isAdmin) {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center px-5 py-12 md:px-8">
      <section className="w-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B]">
          <Shield className="h-6 w-6" />
        </span>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Akses khusus</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24]">Login Administrator</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Autentikasi administrator belum tersedia. Untuk mencegah pemilihan role dari browser, halaman ini tidak menyediakan login demo.
        </p>
        <p className="mt-3 text-xs leading-relaxed text-gray-500">
          Akses admin perlu diverifikasi oleh backend melalui session/token dan role yang tervalidasi. Semua endpoint admin juga harus dilindungi di server.
        </p>
        {/* BACKEND TODO:
            Add admin credential verification, secure session management, role validation, and server-side authorization before enabling sign-in.
        */}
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
