// frontend/src/pages/admin/AdminPesananPage.jsx
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  ClipboardList,
  CreditCard,
  Download,
  PackageCheck,
  Search,
  Truck,
  X,
} from 'lucide-react'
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
  const [selectedOrder, setSelectedOrder] = useState(null)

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

  const countByStatus = (status) =>
    dashboardOrders.filter((order) => order.status === status).length

  // Ekspor menggunakan data contoh yang tersedia di adminData.js.
  const handleExport = () => {
    if (filteredOrders.length === 0) return

    const headers = [
      'ID Pesanan',
      'Tanggal',
      'Pembeli',
      'Tujuan',
      'Produk',
      'Total',
      'Kurir',
      'Status',
    ]

    const rows = filteredOrders.map((order) => [
      order.id,
      order.date,
      order.buyer,
      order.destination,
      order.item,
      order.total,
      order.courier,
      order.status,
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\r\n')

    const blob = new Blob(['\uFEFF', csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const downloadUrl = URL.createObjectURL(blob)
    const downloadLink = document.createElement('a')

    downloadLink.href = downloadUrl
    downloadLink.download = `bumikopyor-pesanan-contoh-${new Date().toISOString().slice(0, 10)}.csv`

    document.body.appendChild(downloadLink)
    downloadLink.click()
    downloadLink.remove()
    URL.revokeObjectURL(downloadUrl)
  }

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="MANAJEMEN TRANSAKSI"
        title="Lihat Pesanan"
        description="Pantau daftar pesanan, pembeli, total pembayaran, dan status pengiriman."
        action={
          <button
            type="button"
            onClick={handleExport}
            disabled={filteredOrders.length === 0}
            title="Unduh data pesanan contoh sesuai pencarian dan filter aktif"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe8df] bg-white px-3 py-2.5 text-[10px] font-bold text-[#3d6149] transition hover:bg-[#f5f8f5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor Data Contoh
          </button>
        }
      />

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10px] leading-relaxed text-amber-900">
        Halaman ini masih menggunakan data contoh dari adminData.js.
        Detail dan ekspor dapat digunakan untuk memeriksa tampilan,
        tetapi perubahan status pesanan belum terhubung ke backend.
      </div>

      <section
        aria-label="Statistik pesanan contoh"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        <AdminStatCard
          icon={ClipboardList}
          value={dashboardOrders.length}
          label="Pesanan dalam data contoh"
          tone="green"
          progress={72}
        />

        <AdminStatCard
          icon={PackageCheck}
          value={countByStatus('Perlu Dikemas')}
          label="Perlu Dikemas"
          tone="orange"
          progress={42}
        />

        <AdminStatCard
          icon={Truck}
          value={countByStatus('Dikirim')}
          label="Dalam Pengiriman"
          tone="mint"
          progress={58}
        />

        <AdminStatCard
          icon={CreditCard}
          value={countByStatus('Menunggu Bayar')}
          label="Menunggu Pembayaran"
          tone="lime"
          progress={34}
        />
      </section>

      <section className="rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <label className="relative block w-full xl:max-w-[330px]">
            <span className="sr-only">Cari pesanan</span>

            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#87938a]" />

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari ID pesanan, pembeli, atau produk..."
              className="w-full rounded-lg border border-[#e6ebe6] bg-[#f7f9f7] py-2.5 pl-9 pr-3 text-[10px] text-[#31483a] outline-none transition placeholder:text-[#9aa39d] focus:border-[#7fa38a] focus:ring-2 focus:ring-[#14452B]/10"
            />
          </label>

          <div className="scrollbar-none flex gap-1.5 overflow-x-auto">
            {ORDER_FILTERS.map((status) => {
              const count =
                status === 'Semua'
                  ? dashboardOrders.length
                  : countByStatus(status)

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={statusFilter === status}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-2 text-[9px] font-semibold transition ${
                    statusFilter === status
                      ? 'bg-[#14543d] text-white'
                      : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                  }`}
                >
                  {status}

                  <span
                    className={
                      statusFilter === status
                        ? 'text-white/75'
                        : 'text-[#98a29a]'
                    }
                  >
                    ({count})
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
        <div className="flex items-center justify-between border-b border-[#edf1ed] px-3.5 py-3 sm:px-4">
          <div>
            <h2 className="text-[11px] font-bold text-[#264b37]">
              Daftar Pesanan
            </h2>

            <p className="mt-0.5 text-[8px] text-[#87918a]">
              {filteredOrders.length} transaksi ditampilkan · data contoh
            </p>
          </div>

          <span className="rounded-full bg-[#f2f5f2] px-2 py-1 text-[8px] font-medium text-[#718078]">
            Hasil filter
          </span>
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
                <tr
                  key={order.id}
                  className="text-[9px] text-[#59675e] transition hover:bg-[#fbfcfb]"
                >
                  <td className="whitespace-nowrap px-3.5 py-2.5">
                    <p className="font-bold text-[#28633d]">
                      {order.id}
                    </p>

                    <p className="mt-0.5 text-[8px] text-[#89938d]">
                      {order.date}
                    </p>
                  </td>

                  <td className="px-3 py-2.5">
                    <p className="max-w-[155px] truncate font-semibold text-[#344a3c]">
                      {order.buyer}
                    </p>

                    <p className="mt-0.5 text-[8px] text-[#89938d]">
                      {order.destination}
                    </p>
                  </td>

                  <td className="max-w-[180px] px-3 py-2.5">
                    {order.item}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[#344a3c]">
                    {formatCurrency(order.total)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    {order.courier}
                  </td>

                  <td className="px-3 py-2.5">
                    <AdminBadge>{order.status}</AdminBadge>
                  </td>

                  <td className="px-3.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-md border border-[#e5eae5] px-2.5 py-1.5 text-[8px] font-semibold text-[#526c5a] transition hover:border-[#a9c3ad] hover:bg-[#f4f8f4]"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-10 text-center text-xs text-[#87918a]"
                  >
                    Pesanan tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#edf1ed] px-3.5 py-2.5 text-[8px] text-[#89938d]">
          Data pesanan masih berupa contoh. Pembaruan pembayaran, status
          pemrosesan, kurir, dan nomor resi memerlukan endpoint pesanan
          pada backend.
        </div>
      </section>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10251a]/45 p-4 backdrop-blur-[2px]"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#edf1ed] pb-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#8b6a47]">
                  Informasi transaksi · data contoh
                </p>

                <h2
                  id="order-detail-title"
                  className="mt-1 text-base font-bold text-[#123f2d]"
                >
                  Detail Pesanan
                </h2>

                <p className="mt-1 text-[10px] text-[#7b887f]">
                  {selectedOrder.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Tutup detail pesanan"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#647168] transition hover:bg-[#f1f5f1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f7f9f7] p-3">
                <p className="text-[9px] text-[#859188]">
                  Tanggal pesanan
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#344a3c]">
                  {selectedOrder.date}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3">
                <p className="text-[9px] text-[#859188]">
                  Status pesanan
                </p>

                <div className="mt-1">
                  <AdminBadge>{selectedOrder.status}</AdminBadge>
                </div>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3 sm:col-span-2">
                <p className="text-[9px] text-[#859188]">
                  Nama pembeli
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#344a3c]">
                  {selectedOrder.buyer}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3 sm:col-span-2">
                <p className="text-[9px] text-[#859188]">
                  Tujuan pengiriman
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#344a3c]">
                  {selectedOrder.destination}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3 sm:col-span-2">
                <p className="text-[9px] text-[#859188]">
                  Produk
                </p>

                <p className="mt-1 text-[11px] font-semibold leading-relaxed text-[#344a3c]">
                  {selectedOrder.item}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3">
                <p className="text-[9px] text-[#859188]">
                  Kurir
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#344a3c]">
                  {selectedOrder.courier}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f9f7] p-3">
                <p className="text-[9px] text-[#859188]">
                  Total pembayaran
                </p>

                <p className="mt-1 text-[11px] font-bold text-[#14543d]">
                  {formatCurrency(selectedOrder.total)}
                </p>
              </div>
            </div>

            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10px] leading-relaxed text-amber-900">
              Informasi di atas hanya data contoh yang tersedia di frontend.
              Status pembayaran terverifikasi, rincian alamat lengkap,
              dan nomor resi belum tersedia dari backend.
            </p>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-[#14543d] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#103f30]"
              >
                Tutup
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
