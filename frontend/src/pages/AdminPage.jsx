import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../utils/apiClient'
import AdminBadge from '../components/AdminBadge'
import AdminStatCard from '../components/AdminStatCard'
import formatCurrency from '../utils/formatCurrency'

const CHART_RANGES = ['7 Hari', '30 Hari', '12 Bulan']

function getChartData(orders, range) {
  const now = new Date()
  const points = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now)
    if (range === '12 Bulan') date.setMonth(date.getMonth() - (6 - index) * 2)
    else date.setDate(date.getDate() - (6 - index) * (range === '30 Hari' ? 5 : 1))
    return {
      date,
      day: range === '12 Bulan'
        ? date.toLocaleDateString('id-ID', { month: 'short' })
        : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
      sales: 0,
      orders: 0,
    }
  })

  orders.forEach((order) => {
    const createdAt = new Date(order.createdAt)
    if (Number.isNaN(createdAt.getTime())) return
    const ageDays = (now - createdAt) / 86400000
    if (ageDays < 0) return
    if (range === '7 Hari' && ageDays >= 7) return
    if (range === '30 Hari' && ageDays >= 30) return
    if (range === '12 Bulan' && ageDays >= 365) return
    const index = range === '12 Bulan'
      ? 6 - Math.min(6, Math.floor(((now.getFullYear() - createdAt.getFullYear()) * 12 + now.getMonth() - createdAt.getMonth()) / 2))
      : 6 - Math.min(6, Math.floor(ageDays / (range === '30 Hari' ? 5 : 1)))
    points[index].orders += 1
    if (['settlement', 'capture', 'success', 'paid'].includes((order.status || '').toLowerCase())) {
      points[index].sales += Number(order.amount) || 0
    }
  })

  const maxSales = Math.max(...points.map((point) => point.sales), 1)
  const maxOrders = Math.max(...points.map((point) => point.orders), 1)
  return points.map((point) => ({
    ...point,
    sales: Math.round((point.sales / maxSales) * 100),
    orders: Math.round((point.orders / maxOrders) * 100),
  }))
}

function isPaidOrder(order) {
  return ['settlement', 'capture', 'success', 'paid'].includes((order.status || '').toLowerCase())
}

export default function AdminPage() {
  const { isAdmin } = useAuth()
  const [chartRange, setChartRange] = useState('7 Hari')
  const [dashboardData, setDashboardData] = useState({
    products: [],
    orders: [],
    partners: [],
    articles: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!isAdmin) return undefined

    Promise.all([
      apiRequest('/api/products/admin'),
      apiRequest('/api/payments/admin'),
      apiRequest('/api/partners/admin'),
      apiRequest('/api/education/admin'),
    ])
      .then(([products, orders, partners, articles]) => {
        if (active) setDashboardData({ products, orders, partners, articles })
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Ringkasan admin gagal dimuat dari server.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [isAdmin])

  const { products, orders, partners, articles } = dashboardData
  const activeProducts = products.filter((product) => product.stockStatus?.toLowerCase() !== 'inactive').length
  const pendingOrders = orders.filter((order) => (order.status || '').toLowerCase() === 'pending').length
  const pendingPartners = partners.filter((partner) => partner.status === 'Menunggu Verifikasi')
  const verifiedPartners = partners.filter((partner) => partner.status === 'Terverifikasi').length
  const monthlyOrders = orders.filter((order) => {
    const createdAt = new Date(order.createdAt)
    const now = new Date()
    return !Number.isNaN(createdAt.getTime()) &&
      createdAt.getMonth() === now.getMonth() &&
      createdAt.getFullYear() === now.getFullYear()
  })
  const monthlyRevenue = monthlyOrders.filter(isPaidOrder).reduce((sum, order) => sum + (Number(order.amount) || 0), 0)
  const chartData = useMemo(() => getChartData(orders, chartRange), [orders, chartRange])
  const quickLinks = [
    { to: '/admin/produk', icon: Package, title: 'Kelola Produk', detail: 'Tambah, edit, atau nonaktifkan produk katalog', count: `${products.length} Produk` },
    { to: '/admin/pesanan', icon: ShoppingBag, title: 'Lihat Pesanan', detail: 'Pantau status pesanan & pengiriman', count: `${pendingOrders} Baru` },
    { to: '/admin/mitra', icon: Users, title: 'Verifikasi Mitra', detail: 'Setujui atau tolak pendaftaran petani baru', count: `${pendingPartners.length} Antrean` },
    { to: '/admin/edukasi', icon: BookOpen, title: 'Update Edukasi', detail: 'Kelola artikel & konten edukasi kopyor', count: `${articles.length} Artikel` },
  ]

  if (!isAdmin) return <Navigate to="/" replace />

  const today = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="space-y-3.5">
      <section className="overflow-hidden rounded-2xl bg-[#104832] p-4 text-white shadow-[0_8px_24px_rgba(16,72,50,0.12)] sm:p-5 md:px-6 md:py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-white/75">ADMIN PANEL</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[8px] font-semibold text-[#d8f2a6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a5dc58]" />
                Operasional
              </span>
            </div>
            <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">Halo, Admin BumiKopyor</h1>
            <p className="mt-1 max-w-2xl text-[10px] leading-relaxed text-white/75 sm:text-[11px]">
              Pantau performa penjualan kopyor, proses pesanan rantai dingin, dan verifikasi mitra petani baru dalam satu tampilan terpadu.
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

      <section aria-label="Statistik ringkasan" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={Package} value={loading ? '…' : activeProducts} label="Produk aktif di katalog" tone="green" progress={82} />
        <AdminStatCard icon={ShoppingBag} value={loading ? '…' : monthlyOrders.length} label="Pesanan bulan ini" tone="orange" progress={67} />
        <AdminStatCard icon={Users} value={loading ? '…' : verifiedPartners} label="Mitra tani terverifikasi" badge={`${pendingPartners.length} antrean`} tone="lime" progress={76} />
        <AdminStatCard icon={TrendingUp} value={loading ? '…' : formatCurrency(monthlyRevenue)} label="Pembayaran berhasil bulan ini" tone="mint" progress={89} />
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">Tren Penjualan &amp; Pesanan</h2>
              <p className="mt-1 text-[9px] text-[#7b867f] sm:text-[10px]">
                Transaksi tersimpan {chartRange === '7 Hari' ? '7 hari' : chartRange === '30 Hari' ? '30 hari' : '12 bulan'} terakhir.
              </p>
            </div>
            <div className="flex rounded-full bg-[#f2f5f2] p-0.5">
              {CHART_RANGES.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setChartRange(range)}
                  className={`rounded-full px-2 py-1 text-[8px] font-semibold transition ${
                    chartRange === range ? 'bg-[#14452B] text-white shadow-sm' : 'text-[#738078] hover:text-[#14452B]'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="relative mt-5 h-36 border-b border-[#edf1ed] bg-[linear-gradient(to_bottom,transparent_24%,#edf1ed_25%,transparent_26%,transparent_49%,#edf1ed_50%,transparent_51%,transparent_74%,#edf1ed_75%,transparent_76%)] sm:h-40">
            <div className="absolute inset-0 grid grid-cols-7 items-end gap-2 px-2 sm:gap-4">
              {chartData.map((item, index) => (
                <div key={item.day} className="flex h-full flex-col items-center justify-end gap-1">
                  <div className="flex h-[calc(100%-22px)] w-full items-end justify-center gap-1">
                    <span
                      className={`w-2.5 rounded-t-[4px] sm:w-4 ${index === 3 || index === 4 ? 'bg-[#14543d]' : 'bg-[#b1dfcf]'}`}
                      style={{ height: `${item.sales}%` }}
                      title={`${item.sales}% penjualan`}
                    />
                    <span
                      className="hidden w-2 rounded-t-[4px] bg-[#d78a67] sm:block"
                      style={{ height: `${item.orders}%` }}
                      title={`${item.orders}% pesanan`}
                    />
                  </div>
                  <span className="text-[8px] text-[#78847d]">{item.day}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[8px] text-[#69776e] sm:text-[9px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[#14543d]" /> Penjualan</span>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-sm bg-[#d78a67]" /> Jumlah pesanan</span>
              <span className="rounded-full bg-[#f3f5f3] px-2 py-1">Data MongoDB</span>
            </div>
            <span className="font-semibold text-[#244b38]">{orders.length} total transaksi</span>
          </div>
        </section>

        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">Aksi Cepat</h2>
            <span className="text-[8px] text-[#89938d]">Pintasan Modul</span>
          </div>
          <div className="mt-3 space-y-2">
            {quickLinks.map(({ to, icon: Icon, title, detail, count }) => (
              <Link
                key={to}
                to={to}
                className={`group flex items-center gap-2.5 rounded-lg border border-[#e8ede8] p-2.5 transition hover:border-[#c5ddca] hover:bg-[#eff7f0] ${
                  to === '/admin/pesanan' ? 'bg-[#eaf7ed]' : 'bg-[#fbfcfb]'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-[#28633d] shadow-[0_1px_4px_rgba(17,59,36,0.06)]">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[10px] font-bold text-[#214533]">
                    {title}
                    {count && <span className="rounded-full bg-[#fff0e7] px-1.5 py-0.5 text-[7px] font-semibold text-[#a65f44]">{count}</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-[8px] text-[#7b867f]">{detail}</span>
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-[#9aa69e] transition group-hover:translate-x-0.5 group-hover:text-[#14452B]" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <section className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
          <div className="flex items-center justify-between border-b border-[#edf1ed] px-3.5 py-3 sm:px-4">
            <div>
              <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">Pesanan Terbaru</h2>
              <p className="mt-0.5 text-[8px] text-[#87918a]">Ringkasan transaksi yang masuk</p>
            </div>
            <Link to="/admin/pesanan" className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#28633d] hover:underline">
              Lihat Semua <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="bg-[#fafcfa] text-[8px] font-semibold uppercase tracking-wide text-[#849087]">
                <tr>
                  <th className="px-3.5 py-2">ID Pesanan</th>
                  <th className="px-3.5 py-2">Pembeli</th>
                  <th className="px-3.5 py-2">Produk</th>
                  <th className="px-3.5 py-2">Total</th>
                  <th className="px-3.5 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f3f0]">
                {orders.slice(0, 3).map((order) => (
                  <tr key={order.orderId} className="text-[9px] text-[#536159]">
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-[#28633d]">{order.orderId}</td>
                    <td className="px-3.5 py-2.5">
                      <p className="max-w-[135px] truncate font-semibold text-[#344a3c]">{order.customerName || order.customerEmail || '—'}</p>
                      <p className="mt-0.5 text-[8px] text-[#87918a]">{[order.regency, order.province].filter(Boolean).join(', ') || '—'}</p>
                    </td>
                    <td className="max-w-[140px] truncate px-3.5 py-2.5">{(order.items || []).map((item) => `${item.quantity}× ${item.name}`).join(', ') || '—'}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-[#344a3c]">{formatCurrency(order.amount)}</td>
                    <td className="px-3.5 py-2.5"><AdminBadge>{order.status}</AdminBadge></td>
                  </tr>
                ))}
                {!loading && orders.length === 0 && <tr><td colSpan="5" className="px-3.5 py-6 text-center text-xs text-gray-500">Belum ada transaksi.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">Calon Mitra Petani</h2>
              <p className="mt-0.5 text-[8px] text-[#87918a]">Mitra baru menunggu verifikasi</p>
            </div>
            <Link to="/admin/mitra" className="text-[8px] font-semibold text-[#28633d] hover:underline">Tinjau Semua</Link>
          </div>
          <div className="mt-3 space-y-2">
            {pendingPartners.slice(0, 3).map((partner) => (
              <div key={partner.id} className="flex items-center gap-2.5 rounded-lg bg-[#f8faf8] p-2">
                <img src={partner.image} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[9px] font-bold text-[#304a39]">{partner.name}</p>
                  <p className="truncate text-[8px] text-[#859087]">{partner.location} · {partner.trees}</p>
                </div>
                <Link to="/admin/mitra" className="rounded-md bg-[#14543d] px-2 py-1 text-[8px] font-semibold text-white transition hover:bg-[#0f402f]">
                  Tinjau
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-2 inline-flex items-center gap-1 text-[8px] text-[#89938d]">
            <CheckCircle2 className="h-3 w-3 text-[#65a30d]" /> {pendingPartners.length} antrean verifikasi di MongoDB
          </p>
        </section>
      </div>

      <p className="text-center text-[8px] text-[#9aa39d]">
        Statistik pembayaran menghitung transaksi berstatus berhasil; persetujuan pesanan dan pengiriman belum tersedia di backend.
      </p>
    </div>
  )
}
