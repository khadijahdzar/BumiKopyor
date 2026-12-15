// frontend/src/pages/HomePage.jsx

// frontend/src/pages/HomePage.jsx
import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { motion } from 'motion/react'
import { Star, ArrowRight, Leaf, Shield, Truck } from 'lucide-react'
import WordReveal from '../components/WordReveal'
import ProductCard from '../components/ProductCard'

// URL backend dari environment Vite
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5263'
).replace(/\/+$/, '')

const features = [
  { icon: Leaf, title: 'Langsung dari Petani', desc: 'Kopyor panen harian dari mitra terverifikasi di Pati.' },
  { icon: Shield, title: 'Quality Checked', desc: 'Seleksi grade A dengan standar sensor & visual.' },
  { icon: Truck, title: 'Pengiriman Terjaga', desc: 'Rantai dingin & packing aman sampai tujuan.' },
]

export default function HomePage() {
  const { handleAddToCart } = useOutletContext() || {}

  // State produk unggulan dari backend
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Mengambil data produk dari ASP.NET Core API
  useEffect(() => {
    const controller = new AbortController()

    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_BASE_URL}/api/products?page=1&pageSize=3&sortBy=popular`,
          {
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error('Gagal mengambil produk unggulan dari server.')
        }

        const data = await response.json()

        if (!Array.isArray(data.items)) {
          throw new Error('Format data produk dari server tidak valid.')
        }

        setProducts(data.items)
      } catch (err) {
        if (err.name === 'AbortError') {
          return
        }

        setError(err.message || 'Terjadi kesalahan saat mengambil produk.')
        setProducts([])
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchFeaturedProducts()

    return () => controller.abort()
  }, [])

  // Mengambil maksimal tiga produk unggulan
  const featured = products.slice(0, 3)

  return (
    <div>
      <section className="relative isolate flex min-h-[100svh] items-start overflow-hidden bg-[#0d2e1c] px-5 pb-32 pt-28 md:items-center md:px-8 md:py-24">
        <img
          src="/assets/hero-section.jpeg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0d2e1c]/95 via-[#0d2e1c]/75 to-[#0d2e1c]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0d2e1c]/50 via-transparent to-[#0d2e1c]/10" />

        <div className="mx-auto grid w-full max-w-7xl items-center gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="hero-float order-2 mx-auto w-full max-w-[220px] sm:max-w-[260px] md:order-1 md:max-w-[480px]"
          >
            <img
              src="/assets/section-melayang.png"
              alt="Kelapa kopyor segar"
              className="h-auto w-full object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.24)]"
            />
          </motion.div>

          <div className="relative z-10 order-1 max-w-2xl md:order-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur"
            >
              <Leaf className="h-3.5 w-3.5" />
              Marketplace Kopyor Pati
            </motion.div>

            <WordReveal
              text="Kelapa Kopyor Asli Langsung dari Bumi Pati"
              className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl"
            />

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Temukan kelapa kopyor grade A, daging beku, olahan siap saji, dan bahan baku B2B dari
              petani mitra terverifikasi.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/produk"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#65a30d] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#4d7c0f]"
              >
                Lihat Produk
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/kebun"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Jelajahi Kebun
              </Link>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              {/* BACKEND TODO:
                  Load the verified average rating and customer count from review and customer analytics services.
              */}
              <div>
                <div className="flex items-center gap-1 text-sm font-bold text-white">
                  <span className="flex gap-0.5 text-[#d89536]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                  <span className="ml-1">4.9/5</span>
                </div>

                <p className="text-xs text-white/70">
                  Dipercaya 2.400+ pelanggan
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-gray-100 bg-white px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 sm:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-3xl border border-gray-100 bg-[#F7F9F6] p-6 transition hover:border-[#14452B]/15 hover:shadow-lg"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B]">
                  <f.icon className="h-5 w-5" />
                </span>

                <h3 className="mt-4 text-base font-bold text-gray-900">
                  {f.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">
                Produk Unggulan
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#113B24] sm:text-3xl">
                Pilihan Terbaik Minggu Ini
              </h2>
            </div>

            <Link
              to="/produk"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#65a30d] hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <p className="mt-10 text-center text-sm text-gray-500">
              Memuat produk unggulan...
            </p>
          ) : error ? (
            <p className="mt-10 text-center text-sm text-red-500" role="alert">
              {error}
            </p>
          ) : featured.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  index={i}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-sm text-gray-500">
              Belum ada produk unggulan tersedia.
            </p>
          )}
        </div>
      </section>

      <section className="px-5 pb-16 md:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="overflow-hidden rounded-[28px] bg-[#0d2e1c] px-6 py-12 text-center sm:px-12 sm:py-16"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#b8d7bf]">
              Agrowisata & Mitra
            </p>

            <h2 className="mx-auto mt-3 max-w-xl text-2xl font-bold text-white sm:text-3xl">
              Kunjungi Kebun Mitra Kopyor di Pati
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm text-white/65">
              Jadwalkan kunjungan, tasting, atau kerja sama supply dengan petani terverifikasi.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/kebun"
                className="rounded-2xl bg-[#65a30d] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#4d7c0f]"
              >
                Lihat Daftar Kebun
              </Link>

              <Link
                to="/produk"
                className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Belanja Produk
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
