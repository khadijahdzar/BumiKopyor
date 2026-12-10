import { useParams, Link, Navigate } from 'react-router-dom'
import { useOutletContext } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Star, MapPin, ShoppingCart, Check } from 'lucide-react'
import { products } from '../data/products'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { handleAddToCart } = useOutletContext() || {}
  const product = products.find((p) => String(p.id) === String(id))

  if (!product) {
    return <Navigate to="/produk" replace />
  }

  const formatPrice = (n) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(n)

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-6 md:px-8 md:pt-8">
      <Link
        to="/produk"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#14452B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative aspect-square overflow-hidden rounded-3xl border border-gray-100 bg-gradient-to-br from-[#eef2eb] to-[#dce9df]"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-8 text-center text-sm font-medium text-gray-500">
              {product.imageLabel || product.name}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex flex-wrap gap-2">
            {(product.badges || []).map((b) => (
              <span
                key={b.label}
                className="rounded-full bg-[#EBF3EE] px-3 py-1 text-[11px] font-bold text-[#14452B]"
              >
                {b.label}
              </span>
            ))}
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
            <Star className="h-4 w-4 fill-[#d89536] text-[#d89536]" />
            <span className="font-semibold text-gray-800">{product.rating}</span>
            <span>({product.reviews} ulasan)</span>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-sm text-gray-500">
            <MapPin className="h-4 w-4 text-[#14452B]" />
            {product.farmer} · {product.location}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>

          <div className="mt-6 rounded-2xl border border-gray-100 bg-[#F7F9F6] p-5">
            <p className="text-2xl font-bold text-[#113B24]">{formatPrice(product.price)}</p>
            <p className="mt-1 text-xs text-gray-500">
              {product.priceLabel || product.unitDetail} {product.unit}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleAddToCart?.(product)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#65a30d] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#4d7c0f]"
            >
              <ShoppingCart className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
            <Link
              to="/keranjang"
              className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Lihat Keranjang
            </Link>
          </div>

          <ul className="mt-8 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#65a30d]" />
              Langsung dari petani mitra terverifikasi
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#65a30d]" />
              Quality check sebelum pengiriman
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#65a30d]" />
              Bisa request pengiriman ke area tertentu
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  )
}
