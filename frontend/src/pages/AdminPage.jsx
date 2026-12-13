// frontend/src/pages/AdminPage.jsx
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AdminStatCard from '../components/AdminStatCard'

// BACKEND:
// Data penjualan masih simulasi.
// Nantinya diganti dengan respons API dashboard dari ASP.NET Core.

const CHART_DATA = {
  '7 Hari': [
    { day: 'Sen', sales: 42, orders: 25 },
    { day: 'Sel', sales: 61, orders: 38 },
    { day: 'Rab', sales: 52, orders: 34 },
    { day: 'Kam', sales: 82, orders: 51 },
    { day: 'Jum', sales: 90, orders: 57 },
    { day: 'Sab', sales: 76, orders: 45 },
    { day: 'Min', sales: 56, orders: 32 },
  ],
  '30 Hari': [
    { day: '1-4', sales: 56, orders: 32 },
    { day: '5-8', sales: 72, orders: 43 },
    { day: '9-12', sales: 64, orders: 38 },
    { day: '13-16', sales: 88, orders: 55 },
    { day: '17-20', sales: 94, orders: 62 },
    { day: '21-24', sales: 79, orders: 48 },
    { day: '25-30', sales: 68, orders: 40 },
  ],
  '12 Bulan': [
    { day: 'Jan', sales: 48, orders: 27 },
    { day: 'Mar', sales: 62, orders: 36 },
    { day: 'Mei', sales: 74, orders: 42 },
    { day: 'Jul', sales: 82, orders: 50 },
    { day: 'Sep', sales: 96, orders: 61 },
    { day: 'Nov', sales: 88, orders: 53 },
    { day: 'Des', sales: 72, orders: 44 },
  ],
}

const CHART_DESCRIPTIONS = {
  '7 Hari': 'Perbandingan omzet dan jumlah pesanan selama 7 hari terakhir.',
  '30 Hari': 'Perbandingan omzet dan jumlah pesanan selama 30 hari terakhir.',
  '12 Bulan': 'Perbandingan omzet dan jumlah pesanan selama 12 bulan terakhir.',
}

const quickLinks = [
  {
    to: '/admin/produk',
    icon: Package,
    title: 'Kelola Produk',
    detail: 'Tambah, edit, atau nonaktifkan produk katalog',
  },
  {
    to: '/admin/pesanan',
    icon: ShoppingBag,
    title: 'Manajemen Pesanan',
    detail: 'Pantau status pesanan dan pengiriman',
  },
  {
    to: '/admin/mitra',
    icon: Users,
    title: 'Manajemen Mitra',
    detail: 'Kelola pendaftaran dan verifikasi mitra',
  },
]

export default function AdminPage() {
  const { isAdmin } = useAuth()

  const [chartRange, setChartRange] = useState('7 Hari')

  // Statistik produk dari backend.
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [productError, setProductError] = useState('')

  // Mengambil data produk administrator dari ASP.NET Core API.
  useEffect(() => {
    let isActive = true

    const fetchProducts = async () => {
      try {
        setLoadingProducts(true)
        setProductError('')

        const response = await fetch(
          'http://localhost:5263/api/products/admin',
          {
            method: 'GET',
            credentials: 'include',
          }
        )

        if (!response.ok) {
          throw new Error(
            'Gagal mengambil statistik produk dari server.'
          )
        }

        const data = await response.json()

        if (isActive) {
          setProducts(data)
        }
      } catch (err) {
        if (isActive) {
          setProductError(
            err.message || 'Terjadi kesalahan saat mengambil produk.'
          )
        }
      } finally {
        if (isActive) {
          setLoadingProducts(false)
        }
      }
    }

    if (isAdmin) {
      fetchProducts()
    }

    return () => {
      isActive = false
    }
  }, [isAdmin])

  if (!isAdmin) return <Navigate to="/" replace />

  const today = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  // Menghitung statistik produk dari respons backend.
  const activeProducts = products.filter(
    (product) => product.stockStatus === 'available'
  ).length

  const totalProducts = products.length

  return (
    <div className="space-y-3.5">

      {/* HEADER DASHBOARD */}
      <section className="overflow-hidden rounded-2xl bg-[#104832] p-4 text-white shadow-[0_8px_24px_rgba(16,72,50,0.12)] sm:p-5 md:px-6 md:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">
                ADMIN PANEL
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[8px] font-semibold text-[#d8f2a6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a5dc58]" />
                Operasional
              </span>
            </div>

            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
              Halo, Admin BumiKopyor
            </h1>

            <p className="mt-1 max-w-2xl text-[10px] leading-relaxed text-white/75 sm:text-[11px]">
              Pantau performa produk, aktivitas pesanan, mitra petani,
              dan perkembangan penjualan BumiKopyor dalam satu dashboard.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/15 px-2.5 py-2 text-[9px] font-semibold text-white/85">
              <CalendarDays className="h-3 w-3" />
              {today}
            </span>

            <Link
              to="/admin/produk"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#a8e55d] px-3 py-2 text-[10px] font-bold text-[#174522] transition hover:bg-[#baf178]"
            >
              <Plus className="h-3 w-3" />
              Tambah Produk
            </Link>
          </div>

        </div>
      </section>

      {/* STATISTIK RINGKASAN */}
      <section
        aria-label="Statistik ringkasan"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        <AdminStatCard
          icon={Package}
          value={
            loadingProducts
              ? '...'
              : productError
                ? '—'
                : totalProducts
          }
          label="Total produk katalog"
          badge="Data backend"
          tone="green"
          progress={82}
        />

        <AdminStatCard
          icon={ShoppingBag}
          value="—"
          label="Pesanan bulan ini"
          badge="API belum tersedia"
          tone="orange"
          progress={0}
        />

        <AdminStatCard
          icon={Users}
          value="—"
          label="Mitra terverifikasi"
          badge="API belum tersedia"
          tone="lime"
          progress={0}
        />

        <AdminStatCard
          icon={TrendingUp}
          value="—"
          label="Omzet bulan ini"
          badge="Menunggu API penjualan"
          tone="mint"
          progress={0}
        />
      </section>

      {/* GRAFIK DAN AKSI CEPAT */}
      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">

        {/* GRAFIK PENJUALAN */}
        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">
                Tren Penjualan &amp; Pesanan
              </h2>

              <p className="mt-1 text-[9px] text-[#7b867f] sm:text-[10px]">
                {CHART_DESCRIPTIONS[chartRange]}
              </p>
            </div>

            <div className="flex rounded-full bg-[#f2f5f2] p-0.5">
              {Object.keys(CHART_DATA).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setChartRange(range)}
                  className={`rounded-full px-2 py-1 text-[8px] font-semibold transition ${
                    chartRange === range
                      ? 'bg-[#14452B] text-white shadow-sm'
                      : 'text-[#738078] hover:text-[#14452B]'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-5 h-36 border-b border-[#edf1ed] bg-[linear-gradient(to_bottom,transparent_24%,#edf1ed_25%,transparent_26%,transparent_49%,#edf1ed_50%,transparent_51%,transparent_74%,#edf1ed_75%,transparent_76%)] sm:h-40">

            <div className="absolute inset-0 grid grid-cols-7 items-end gap-2 px-2 sm:gap-4">
              {CHART_DATA[chartRange].map((item, index) => (
                <div
                  key={item.day}
                  className="flex h-full flex-col items-center justify-end gap-1"
                >
                  <div className="flex h-[calc(100%-22px)] w-full items-end justify-center gap-1">

                    <span
                      className={`w-2.5 rounded-t-[4px] sm:w-4 ${
                        index === 3 || index === 4
                          ? 'bg-[#14543d]'
                          : 'bg-[#b1dfcf]'
                      }`}
                      style={{ height: `${item.sales}%` }}
                      title={`${item.sales}% penjualan simulasi`}
                    />

                    <span
                      className="hidden w-2 rounded-t-[4px] bg-[#d78a67] sm:block"
                      style={{ height: `${item.orders}%` }}
                      title={`${item.orders}% pesanan simulasi`}
                    />

                  </div>

                  <span className="text-[8px] text-[#78847d]">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[8px] text-[#69776e] sm:text-[9px]">

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">

              <span className="inline-flex items-center gap-1">
                <i className="h-2 w-2 rounded-sm bg-[#14543d]" />
                Penjualan
              </span>

              <span className="inline-flex items-center gap-1">
                <i className="h-2 w-2 rounded-sm bg-[#d78a67]" />
                Jumlah pesanan
              </span>

              <span className="rounded-full bg-[#f3f5f3] px-2 py-1">
                Data simulasi
              </span>

            </div>

            <span className="font-semibold text-[#244b38]">
              Visualisasi sementara
            </span>

          </div>
        </section>

        {/* AKSI CEPAT */}
        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">

          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">
              Aksi Cepat
            </h2>

            <span className="text-[8px] text-[#89938d]">
              Pintasan Modul
            </span>
          </div>

          <div className="mt-3 space-y-2">

            {quickLinks.map(({ to, icon: Icon, title, detail }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-2.5 rounded-lg border border-[#e8ede8] bg-[#fbfcfb] p-2.5 transition hover:border-[#c5ddca] hover:bg-[#eff7f0]"
              >

                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#28633d] shadow-[0_1px_4px_rgba(17,59,36,0.06)]">
                  <Icon className="h-3.5 w-3.5" />
                </span>

                <span className="min-w-0 flex-1">

                  <span className="block text-[10px] font-bold text-[#214533]">
                    {title}
                  </span>

                  <span className="mt-0.5 block truncate text-[8px] text-[#7b867f]">
                    {detail}
                  </span>

                </span>

                <ArrowRight className="h-3 w-3 shrink-0 text-[#9aa69e] transition group-hover:translate-x-0.5 group-hover:text-[#14452B]" />

              </Link>
            ))}

          </div>
        </section>

      </div>

      {/* INFORMASI STATISTIK PRODUK */}
      <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <div>
            <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">
              Ringkasan Katalog Produk
            </h2>

            <p className="mt-1 text-[9px] text-[#7b867f]">
              Informasi inventaris yang diambil langsung dari backend.
            </p>
          </div>

          <Link
            to="/admin/produk"
            className="text-[9px] font-semibold text-[#28633d] hover:underline"
          >
            Kelola Produk →
          </Link>

        </div>

        {loadingProducts ? (
          <p className="mt-4 text-center text-[10px] text-[#87918a]">
            Memuat statistik produk...
          </p>
        ) : productError ? (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-[10px] text-red-600">
            {productError}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">

            <div className="rounded-lg bg-[#f5f8f5] p-3">
              <p className="text-[9px] text-[#7b867f]">
                Total Produk
              </p>
              <p className="mt-1 text-lg font-bold text-[#14543d]">
                {totalProducts}
              </p>
            </div>

            <div className="rounded-lg bg-[#f5f8f5] p-3">
              <p className="text-[9px] text-[#7b867f]">
                Produk Aktif
              </p>
              <p className="mt-1 text-lg font-bold text-[#14543d]">
                {activeProducts}
              </p>
            </div>

            <div className="col-span-2 rounded-lg bg-[#f5f8f5] p-3 sm:col-span-1">
              <p className="text-[9px] text-[#7b867f]">
                Produk Pre-Order
              </p>
              <p className="mt-1 text-lg font-bold text-[#14543d]">
                {products.filter(
                  (product) => product.stockStatus === 'preorder'
                ).length}
              </p>
            </div>

          </div>
        )}

      </section>

      <p className="text-center text-[8px] text-[#9aa39d]">
        Statistik produk berasal dari ASP.NET Core API.
        Data pesanan, mitra, omzet, dan grafik penjualan masih menunggu integrasi API.
      </p>

    </div>
  )
}
