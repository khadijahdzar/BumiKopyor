// frontend/src/pages/admin/AdminPesananPage.jsx
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ClipboardList, CreditCard, PackageCheck, Search, Truck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { dashboardOrders } from '../../data/adminData'
import formatCurrency from '../../utils/formatCurrency'

const ORDER_FILTERS = ['Semua', 'Perlu Dikemas', 'Menunggu Bayar', 'Dikirim', 'Selesai', 'Dibatalkan']

export default function AdminPesananPage() {
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')

  const filteredOrders = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return dashboardOrders.filter((order) => {
      const matchesStatus = statusFilter === 'Semua' || order.status === statusFilter
      const matchesSearch =
        !searchTerm ||
        order.id.toLowerCase().includes(searchTerm) ||
        order.buyer.toLowerCase().includes(searchTerm) ||
        order.item.toLowerCase().includes(searchTerm)
      return matchesStatus && matchesSearch
    })
  }, [query, statusFilter])

  const countByStatus = (status) => dashboardOrders.filter((order) => order.status === status).length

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

      {/* BACKEND TODO:
          Load authorized order, payment, fulfillment, courier, and tracking data with server-side pagination and error handling.
      */}
      <section aria-label="Statistik pesanan" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={ClipboardList} value={dashboardOrders.length} label="Pesanan dalam data contoh" tone="green" progress={72} />
        <AdminStatCard icon={PackageCheck} value={countByStatus('Perlu Dikemas')} label="Perlu Dikemas" tone="orange" progress={42} />
        <AdminStatCard icon={Truck} value={countByStatus('Dikirim')} label="Dalam Pengiriman" tone="mint" progress={58} />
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
            <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredOrders.length} transaksi ditampilkan · data tampilan contoh</p>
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
              {filteredOrders.map((order) => (
                <tr key={order.id} className="text-[9px] text-[#59675e] transition hover:bg-[#fbfcfb]">
                  <td className="whitespace-nowrap px-3.5 py-2.5">
                    <p className="font-bold text-[#28633d]">{order.id}</p>
                    <p className="mt-0.5 text-[8px] text-[#89938d]">{order.date}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="max-w-[155px] truncate font-semibold text-[#344a3c]">{order.buyer}</p>
                    <p className="mt-0.5 text-[8px] text-[#89938d]">{order.destination}</p>
                  </td>
                  <td className="max-w-[180px] px-3 py-2.5">{order.item}</td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[#344a3c]">{formatCurrency(order.total)}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">{order.courier}</td>
                  <td className="px-3 py-2.5"><AdminBadge>{order.status}</AdminBadge></td>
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
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-xs text-[#87918a]">Pesanan tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf1ed] px-3.5 py-2.5 text-[8px] text-[#89938d]">
          Pembaruan status dan detail transaksi belum tersedia sebelum endpoint pesanan terhubung.
        </div>
      </section>
    </div>
  )
}
