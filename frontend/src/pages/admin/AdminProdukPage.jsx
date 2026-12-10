import { Navigate, Link } from 'react-router-dom'
import { Package, ArrowLeft, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AdminProdukPage() {
  const { isAdmin } = useAuth()

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 md:px-8 md:pt-8">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/admin" className="flex items-center gap-1 text-sm text-gray-500 hover:text-[#795548]">
          <ArrowLeft className="h-4 w-4" /> Kembali
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Admin</p>
          <h1 className="mt-1 text-2xl font-bold text-[#113B24]">Kelola Produk</h1>
          <p className="mt-1 text-sm text-gray-500">Tambah, edit, atau nonaktifkan produk katalog</p>
        </div>
        <button className="flex items-center gap-2 rounded-2xl bg-[#795548] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5d4037]">
          <Plus className="h-4 w-4" /> Tambah Produk
        </button>
      </div>

      {/* Placeholder Content */}
      <div className="mt-10 rounded-3xl border border-dashed border-gray-200 bg-white p-12 text-center">
        <Package className="mx-auto h-10 w-10 text-gray-300" />
        <h3 className="mt-4 text-base font-semibold text-gray-700">Halaman Kelola Produk</h3>
        <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
          UI siap. Backend belum terhubung.
          <br />
          <span className="text-xs text-gray-400">
            TODO Backend: GET /api/products, POST /api/products, PUT /api/products/:id
          </span>
        </p>
      </div>
    </div>
  )
}
