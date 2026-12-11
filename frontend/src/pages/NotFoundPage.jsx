import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#6b8a72]">404</p>
      <h1 className="mt-2 text-2xl font-bold text-[#113B24]">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-gray-500">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
      <Link to="/" className="mt-6 rounded-xl bg-[#14452B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#113B24]">
        Kembali ke beranda
      </Link>
    </section>
  )
}
