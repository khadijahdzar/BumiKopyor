// frontend/src/pages/AdminPage.jsx
import { useState } from 'react'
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
import AdminBadge from '../components/AdminBadge'
import AdminStatCard from '../components/AdminStatCard'
import { dashboardOrders, partnerApplications } from '../data/adminData'
import formatCurrency from '../utils/formatCurrency'

// BACKEND TODO:
// Replace sample dashboard totals and chart series with role-protected analytics for products, orders, partners, revenue, and date ranges.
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

// BACKEND TODO:
// Populate quick-link counts from the same authorized dashboard response used by the summary cards.
const quickLinks = [
  { to: '/admin/produk', icon: Package, title: 'Kelola Produk', detail: 'Tambah, edit, atau nonaktifkan produk katalog', count: '24 Produk' },
  { to: '/admin/pesanan', icon: ShoppingBag, title: 'Lihat Pesanan', detail: 'Pantau status pesanan & pengiriman', count: '12 Baru' },
  { to: '/admin/mitra', icon: Users, title: 'Verifikasi Mitra', detail: 'Setujui atau tolak pendaftaran petani baru', count: '3 Antrean' },
  { to: '/admin/edukasi', icon: BookOpen, title: 'Update Edukasi', detail: 'Kelola artikel & konten edukasi kopyor', count: '' },
]

export default function AdminPage() {
  const { isAdmin } = useAuth()
  const [chartRange, setChartRange] = useState('7 Hari')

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
        <AdminStatCard icon={Package} value="24" label="Produk aktif di katalog" badge="+ 6 baru" tone="green" progress={82} />
        <AdminStatCard icon={ShoppingBag} value="186" label="Pesanan bulan ini" badge="+ 14,4%" tone="orange" progress={67} />
        <AdminStatCard icon={Users} value="48" label="Mitra tani terverifikasi" badge="3 antrean" tone="lime" progress={76} />
        <AdminStatCard icon={TrendingUp} value="Rp 42jt" label="Omzet kotor bulan ini" badge="+ 12,5%" tone="mint" progress={89} />
      </section>

      <div className="grid gap-3.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,1fr)]">
        <section className="rounded-xl border border-[#e7ece7] bg-white p-3.5 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xs font-bold text-[#153f2f] sm:text-sm">Tren Penjualan &amp; Pesanan</h2>
              <p className="mt-1 text-[9px] text-[#7b867f] sm:text-[10px]">{CHART_DESCRIPTIONS[chartRange]}</p>
            </div>
            <div className="flex rounded-full bg-[#f2f5f2] p-0.5">
              {Object.keys(CHART_DATA).map((range) => (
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
              {CHART_DATA[chartRange].map((item, index) => (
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
              <span className="rounded-full bg-[#f3f5f3] px-2 py-1">Data contoh</span>
            </div>
            <span className="font-semibold text-[#244b38]">Visualisasi tren contoh</span>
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
                {dashboardOrders.slice(0, 3).map((order) => (
                  <tr key={order.id} className="text-[9px] text-[#536159]">
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-[#28633d]">{order.id}</td>
                    <td className="px-3.5 py-2.5">
                      <p className="max-w-[135px] truncate font-semibold text-[#344a3c]">{order.buyer}</p>
                      <p className="mt-0.5 text-[8px] text-[#87918a]">{order.destination}</p>
                    </td>
                    <td className="max-w-[140px] truncate px-3.5 py-2.5">{order.item}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-[#344a3c]">{formatCurrency(order.total)}</td>
                    <td className="px-3.5 py-2.5"><AdminBadge>{order.status}</AdminBadge></td>
                  </tr>
                ))}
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
            {partnerApplications.map((partner) => (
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
            <CheckCircle2 className="h-3 w-3 text-[#65a30d]" /> 3 antrean verifikasi baru
          </p>
        </section>
      </div>

      <p className="text-center text-[8px] text-[#9aa39d]">
        Data dashboard saat ini merupakan data tampilan contoh. Hubungkan ke API admin sebelum digunakan sebagai laporan operasional.
      </p>
    </div>
  )
}
