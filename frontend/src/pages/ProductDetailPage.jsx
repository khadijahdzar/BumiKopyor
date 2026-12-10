import { useParams, Link, Navigate } from 'react-router-dom'
import { useOutletContext } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Star, MapPin, ShoppingCart, Check, Shield, Truck, Leaf } from 'lucide-react'
import { products } from '../data/products'
import ProductCard from '../components/ProductCard'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { handleAddToCart } = useOutletContext() || {}
  const product = products.find((p) => String(p.id) === String(id))

  if (!product) {
    return <Navigate to="/produk" replace />
  }

  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3)

  const formatPrice = (n) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(n)

  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-6 md:px-8 md:pt-8">
      <Link
        to="/produk"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#14452B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-gray-100 bg-gradient-to-br from-[#eef2eb] to-[#dce9df] shadow-sm">
            {product.image ? (
              <img src={product.image} alt={product.name} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-8 text-center text-sm font-medium text-gray-500">
                {product.imageLabel || product.name}
              </div>
            )}
            {(product.badges || []).length > 0 && (
              <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                {product.badges.map((b) => (
                  <span key={b.label} className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#14452B] shadow-sm backdrop-blur">{b.label}</span>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#28633d]">{product.category}</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4 fill-[#d89536] text-[#d89536]" />
              <span className="font-semibold text-gray-800">{product.rating}</span>
              <span className="text-gray-400">({product.reviews} ulasan)</span>
            </span>
            <span className="text-gray-300">·</span>
            <span className="inline-flex items-center gap-1 text-gray-500">
              <MapPin className="h-4 w-4 text-[#14452B]" />
              {product.farmer} · {product.location}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>

          <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-2xl font-bold text-[#113B24]">{formatPrice(product.price)}</p>
            <p className="mt-1 text-xs text-gray-500">{product.priceLabel || product.unitDetail} {product.unit}</p>
            {product.stockStatus === 'preorder' && (
              <p className="mt-2 text-xs font-semibold text-amber-700">Status: Pre-Order</p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => handleAddToCart?.(product)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#65a30d] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#4d7c0f] sm:flex-none">
              <ShoppingCart className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
            <Link to="/keranjang" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-6 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
              Lihat Keranjang
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[{ icon: Leaf, t: 'Dari Petani Mitra', d: 'Terverifikasi' }, { icon: Shield, t: 'Quality Check', d: 'Grade terjamin' }, { icon: Truck, t: 'Pengiriman', d: 'Rantai dingin' }].map((x) => (
              <div key={x.t} className="flex items-start gap-2.5 rounded-2xl border border-gray-100 bg-[#F7F9F6] p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
                  <x.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-gray-900">{x.t}</p>
                  <p className="text-[11px] text-gray-500">{x.d}</p>
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-6 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#65a30d]" /> Langsung dari petani mitra terverifikasi</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#65a30d]" /> Quality check sebelum pengiriman</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#65a30d]" /> Bisa request pengiriman ke area tertentu</li>
          </ul>
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-lg font-bold text-[#113B24]">Produk Serupa</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
