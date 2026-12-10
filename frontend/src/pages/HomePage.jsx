import { Link, useOutletContext } from 'react-router-dom'
import { motion } from 'motion/react'
import { Check, MapPin, Star, ArrowRight, Leaf, Shield, Truck } from 'lucide-react'
import WordReveal from '../components/WordReveal'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'

const features = [
  { icon: Leaf, title: 'Langsung dari Petani', desc: 'Kopyor panen harian dari mitra terverifikasi di Pati.' },
  { icon: Shield, title: 'Quality Checked', desc: 'Seleksi grade A dengan standar sensor & visual.' },
  { icon: Truck, title: 'Pengiriman Terjaga', desc: 'Rantai dingin & packing aman sampai tujuan.' },
]

export default function HomePage() {
  const { handleAddToCart } = useOutletContext() || {}
  const featured = products.slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
        <div
          className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, #dce9df, transparent 70%)' }}
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#14452B]/15 bg-[#EBF3EE] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#14452B]"
            >
              <Leaf className="h-3.5 w-3.5" />
              Marketplace Kopyor Pati
            </motion.div>

            <WordReveal
              text="Kelapa Kopyor Asli Langsung dari Bumi Pati"
              className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[#113B24] sm:text-4xl md:text-5xl"
            />

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-gray-600 sm:text-base">
              Temukan kelapa kopyor grade A, daging beku, olahan siap saji, dan bahan baku B2B dari
              petani mitra terverifikasi.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/produk"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#65a30d] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#65a30d]/25 transition hover:bg-[#4d7c0f]"
              >
                Lihat Produk
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/kebun"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#65a30d]/25 bg-white px-6 py-3.5 text-sm font-semibold text-[#65a30d] transition hover:bg-[#f0fdf4]"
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
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-[#14452B] ${
                      i % 2 === 0 ? 'bg-[#EBF3EE]' : 'bg-[#dce9df]'
                    }`}
                  >
                    {String.fromCharCode(64 + i)}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-sm font-bold text-gray-900">
                  <span className="flex gap-0.5 text-[#d89536]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                  <span className="ml-1">4.9/5</span>
                </div>
                <p className="text-xs text-gray-500">Dipercaya 2.400+ pelanggan</p>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[520px]"
          >
            <div className="aspect-[1.05/1] overflow-hidden rounded-[28px] bg-gradient-to-br from-[#eef2eb] via-[#dce9df] to-[#c5d9c8] shadow-2xl shadow-[#14452B]/10">
              <div className="flex h-full items-center justify-center p-8 text-center text-sm font-medium text-gray-500">
                Foto Kelapa Kopyor Belah Segar
              </div>
            </div>
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-bold text-[#14452B] shadow-lg backdrop-blur sm:left-6 sm:top-6">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EBF3EE]">
                <Check className="h-3.5 w-3.5" />
              </span>
              100% Kopyor Asli Pati
            </div>
            <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-gray-100 bg-white/95 p-4 shadow-xl backdrop-blur sm:left-6 sm:right-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">Panen Terkini</p>
                  <p className="text-xs text-gray-500">Kebun Margoyoso & Tayu, Pati</p>
                </div>
              </div>
            </div>
          </motion.div>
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
                <h3 className="mt-4 text-base font-bold text-gray-900">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Produk Unggulan</p>
              <h2 className="mt-2 text-2xl font-bold text-[#113B24] sm:text-3xl">Pilihan Terbaik Minggu Ini</h2>
            </div>
            <Link to="/produk" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#65a30d] hover:underline">
              Lihat semua <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onAddToCart={handleAddToCart} />
            ))}
          </div>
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
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#b8d7bf]">Agrowisata & Mitra</p>
            <h2 className="mx-auto mt-3 max-w-xl text-2xl font-bold text-white sm:text-3xl">
              Kunjungi Kebun Mitra Kopyor di Pati
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-white/65">
              Jadwalkan kunjungan, tasting, atau kerja sama supply dengan petani terverifikasi.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/kebun" className="rounded-2xl bg-[#65a30d] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#4d7c0f]">
                Lihat Daftar Kebun
              </Link>
              <Link to="/produk" className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20">
                Belanja Produk
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
