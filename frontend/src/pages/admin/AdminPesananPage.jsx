import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ClipboardList, CreditCard, PackageCheck, Search, Truck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import formatCurrency from '../../utils/formatCurrency'
import { apiRequest } from '../../utils/apiClient'

const ORDER_FILTERS = ['Semua', 'Menunggu Bayar', 'Selesai', 'Dibatalkan', 'Ditolak']

function statusLabel(status) {
  return ({
    pending: 'Menunggu Bayar',
    settlement: 'Selesai',
    capture: 'Selesai',
    success: 'Selesai',
    paid: 'Selesai',
    expire: 'Dibatalkan',
    cancel: 'Dibatalkan',
    deny: 'Ditolak',
    failure: 'Ditolak',
  }[(status || '').toLowerCase()] || status || 'Tidak diketahui')
}

export default function AdminPesananPage() {
  const { isAdmin } = useAuth()
  const [dashboardOrders, setDashboardOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')

  useEffect(() => {
    let active = true
    if (!isAdmin) return undefined

    apiRequest('/api/payments/admin')
      .then((orders) => {
        if (active) setDashboardOrders(orders)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Pesanan gagal dimuat dari server.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [isAdmin])

  const filteredOrders = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return dashboardOrders.filter((order) => {
      const matchesStatus = statusFilter === 'Semua' || statusLabel(order.status) === statusFilter
      const matchesSearch =
        !searchTerm ||
        (order.orderId || '').toLowerCase().includes(searchTerm) ||
        (order.customerEmail || '').toLowerCase().includes(searchTerm) ||
        (order.items || []).some((item) => (item.name || '').toLowerCase().includes(searchTerm))
      return matchesStatus && matchesSearch
    })
  }, [dashboardOrders, query, statusFilter])

  const countByStatus = (status) => dashboardOrders.filter((order) => statusLabel(order.status) === status).length

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="MANAJEMEN TRANSAKSI"
        title="Lihat Pesanan"
        description="Pantau status pembayaran, persiapan produk, dan pengiriman pesanan pelanggan."
        action={
          <>
            {/* BACKEND TODO:
                Generate an authorized order export using the same filters and server-side report totals.
            */}
          <button
            type="button"
            disabled
            title="Ekspor pesanan tersedia setelah integrasi backend"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe8df] bg-white px-3 py-2.5 text-[10px] font-bold text-[#3d6149] opacity-70"
          >
            Ekspor Data
          </button>
          </>
        }
      />

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}
      <section aria-label="Statistik pesanan" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={ClipboardList} value={dashboardOrders.length} label="Pesanan di database" tone="green" progress={72} />
        <AdminStatCard icon={PackageCheck} value={countByStatus('Selesai')} label="Pembayaran Berhasil" tone="orange" progress={42} />
        <AdminStatCard icon={Truck} value={countByStatus('Dibatalkan') + countByStatus('Ditolak')} label="Gagal / Dibatalkan" tone="mint" progress={58} />
        <AdminStatCard icon={CreditCard} value={countByStatus('Menunggu Bayar')} label="Menunggu Pembayaran" tone="lime" progress={34} />
      </section>

      <section className="rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <label className="relative block w-full xl:max-w-[330px]">
            <span className="sr-only">Cari pesanan</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#87938a]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari ID pesanan atau nama pembeli..."
              className="w-full rounded-lg border border-[#e6ebe6] bg-[#f7f9f7] py-2.5 pl-9 pr-3 text-[10px] text-[#31483a] outline-none transition placeholder:text-[#9aa39d] focus:border-[#7fa38a] focus:ring-2 focus:ring-[#14452B]/10"
            />
          </label>
          <div className="scrollbar-none flex gap-1.5 overflow-x-auto">
            {ORDER_FILTERS.map((status) => {
              const count = status === 'Semua' ? dashboardOrders.length : countByStatus(status)
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-2 text-[9px] font-semibold transition ${
                    statusFilter === status ? 'bg-[#14543d] text-white' : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                  }`}
                >
                  {status} <span className={statusFilter === status ? 'text-white/75' : 'text-[#98a29a'}>({count})</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
        <div className="flex items-center justify-between border-b border-[#edf1ed] px-3.5 py-3 sm:px-4">
          <div>
            <h2 className="text-[11px] font-bold text-[#264b37]">Daftar Pesanan</h2>
            <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredOrders.length} transaksi ditampilkan</p>
          </div>
          <span className="rounded-full bg-[#f2f5f2] px-2 py-1 text-[8px] font-medium text-[#718078]">Terbaru</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead className="bg-[#fafcfa] text-[8px] font-semibold text-[#77847b] sm:text-[9px]">
              <tr>
                <th className="px-3.5 py-2.5">ID Pesanan</th>
                <th className="px-3 py-2.5">Pembeli</th>
                <th className="px-3 py-2.5">Produk</th>
                <th className="px-3 py-2.5">Total Pembayaran</th>
                <th className="px-3 py-2.5">Kurir</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3.5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff2ef]">
              {loading && <tr><td colSpan="7" className="px-4 py-10 text-center text-xs text-gray-500">Memuat pesanan...</td></tr>}
              {filteredOrders.map((order) => (
                <tr key={order.orderId} className="text-[9px] text-[#59675e] transition hover:bg-[#fbfcfb]">
                  <td className="whitespace-nowrap px-3.5 py-2.5">
                    <p className="font-bold text-[#28633d]">{order.orderId}</p>
                    <p className="mt-0.5 text-[8px] text-[#89938d]">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="max-w-[155px] truncate font-semibold text-[#344a3c]">{order.customerName || order.customerEmail || '—'}</p>
                    <p className="mt-0.5 text-[8px] text-[#89938d]">{[order.regency, order.province].filter(Boolean).join(', ') || '—'}</p>
                  </td>
                  <td className="max-w-[180px] px-3 py-2.5">{(order.items || []).map((item) => `${item.quantity}× ${item.name}`).join(', ') || 'Rincian tidak tersedia'}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[#344a3c]">{formatCurrency(order.amount)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">{order.shippingId || '—'}</td>
                  <td className="px-3 py-2.5"><AdminBadge>{statusLabel(order.status)}</AdminBadge></td>
                  <td className="px-3.5 py-2.5 text-right">
                    {/* BACKEND TODO:
                        Show order details and submit verified payment, cancellation, fulfillment, and shipment/tracking updates.
                    */}
                    <button
                      type="button"
                      disabled
                      title="Detail pesanan tersedia setelah integrasi backend"
                      className="rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#526c5a] opacity-70"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-xs text-[#87918a]">Pesanan tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf1ed] px-3.5 py-2.5 text-[8px] text-[#89938d]">
          Status pembayaran mengikuti pembaruan dari Midtrans; pengiriman menampilkan pilihan yang tersimpan saat checkout.
        </div>
      </section>
    </div>
  )
}
