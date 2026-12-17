import { useEffect, useState } from 'react'
import { useParams, Link, Navigate, useOutletContext, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Star, MapPin, ShoppingCart, Shield, Truck, Leaf, Minus, Plus } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import formatCurrency from '../utils/formatCurrency'
import { apiRequest } from '../utils/apiClient'

export default function ProductDetailPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadProduct = async () => {
      try {
        setLoading(true)
        const result = await apiRequest(`/api/products/${id}`)
        const relatedResult = await apiRequest(
          `/api/products?page=1&pageSize=100&category=${encodeURIComponent(result.category || '')}`,
        )
        if (active) {
          setProduct(result)
          setRelated((relatedResult.items || []).filter((item) => String(item.id) !== String(result.id)).slice(0, 3))
          setError('')
        }
      } catch (loadError) {
        if (active) {
          setProduct(null)
          setError(loadError.message || 'Produk gagal dimuat dari server.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadProduct()
    return () => { active = false }
  }, [id])

  if (loading) {
    return <div role="status" className="mx-auto max-w-7xl px-5 py-10 text-sm text-gray-500">Memuat produk...</div>
  }
  if (error) {
    return <div role="alert" className="mx-auto max-w-7xl px-5 py-10 text-sm text-red-700">{error}</div>
  }
  if (!product) return <Navigate to="/produk" replace />

  return <ProductDetailContent key={product.id} product={product} related={related} />
}

function ProductDetailContent({ product, related }) {
  const { handleAddToCart } = useOutletContext() || {}
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)

  const availability = product.stockStatus === 'preorder' ? 'Pre-order' : 'Tersedia'

  const addSelectedQuantity = () => {
    // BACKEND TODO:
    // Submit the selected product and quantity to the cart API, then let the server validate stock and price.
    handleAddToCart?.(product, quantity)
  }

  const buyNow = () => {
    addSelectedQuantity()
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-6 md:px-8 md:pt-8">
      <Link to="/produk" className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 transition hover:text-[#14452B]">
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-gray-100 bg-[#F3F5F1] shadow-sm">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-contain p-3 sm:p-6"
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                  event.currentTarget.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            <div className={`flex h-full w-full items-center justify-center p-8 text-center text-sm font-medium text-gray-500 ${product.image ? 'hidden' : ''}`}>
              {product.imageLabel || product.name}
            </div>
            {(product.badges || []).length > 0 && (
              <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                {product.badges.map((badge) => (
                  <span key={badge.label} className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#14452B] shadow-sm backdrop-blur">
                    {badge.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#28633d]">{product.category}</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">{product.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-gray-600">
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4 fill-[#d89536] text-[#d89536]" />
              <span className="font-semibold text-gray-800">{product.rating}</span>
              <span className="text-gray-400">({product.reviews} ulasan)</span>
            </span>
            <span className="hidden text-gray-300 sm:inline">·</span>
            <span className="inline-flex items-center gap-1 text-gray-500">
              <MapPin className="h-4 w-4 text-[#14452B]" />
              {product.farmer} · {product.location}
            </span>
          </div>

          <div className="mt-6 border-y border-gray-100 py-5">
            <p className="text-3xl font-bold tracking-tight text-[#113B24]">{formatCurrency(product.price)}</p>
            <p className="mt-1 text-sm text-gray-500">{product.priceLabel || product.unitDetail} {product.unit}</p>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl bg-white p-4 sm:p-5">
            <div>
              <dt className="text-xs text-gray-500">Ketersediaan</dt>
              <dd className={`mt-1 text-sm font-semibold ${product.stockStatus === 'preorder' ? 'text-amber-700' : 'text-[#28633d]'}`}>
                {availability}
              </dd>
            </div>
            {product.unitDetail && (
              <div>
                <dt className="text-xs text-gray-500">Informasi produk</dt>
                <dd className="mt-1 text-sm font-semibold text-gray-800">{product.unitDetail}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-gray-500">Petani / penjual</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-800">{product.farmer}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Asal</dt>
              <dd className="mt-1 text-sm font-semibold text-gray-800">{product.location}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 items-center justify-between rounded-xl border border-gray-200 bg-white px-2 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#14452B] transition hover:bg-[#F3F7F4]"
                aria-label="Kurangi jumlah"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#14452B] transition hover:bg-[#F3F7F4]"
                aria-label="Tambah jumlah"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={addSelectedQuantity}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#14452B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#113B24]"
            >
              <ShoppingCart className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              onClick={buyNow}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#14452B]/20 bg-white px-5 py-3 text-sm font-semibold text-[#14452B] transition hover:bg-[#F3F7F4]"
            >
              Beli Sekarang
            </button>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Leaf, title: 'Dari Petani Mitra', detail: 'Terverifikasi' },
              { icon: Shield, title: 'Quality Check', detail: 'Seleksi produk' },
              { icon: Truck, title: 'Pengiriman', detail: 'Rantai dingin' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5 rounded-2xl border border-gray-100 bg-white p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
                  <item.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-gray-900">{item.title}</p>
                  <p className="text-[11px] text-gray-500">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      <section className="mt-12 rounded-3xl border border-gray-100 bg-white p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[#113B24]">Tentang Produk</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-gray-600">{product.description}</p>
        {product.tags?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-[#F3F7F4] px-3 py-1.5 text-xs font-medium text-[#28633d]">{tag}</span>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-bold text-[#113B24]">Produk Serupa</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <ProductCard key={item.id} product={item} index={index} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
