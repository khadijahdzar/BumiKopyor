// frontend/src/pages/PaymentResultPage.jsx
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Clock3, CircleAlert, RotateCcw, ArrowLeft, Truck } from 'lucide-react'
import formatCurrency from '../utils/formatCurrency'
import { useCart } from '../context/CartContext'

const RESULTS = {
  success: {
    title: 'Pembayaran Berhasil!',
    description: 'Terima kasih telah berbelanja di BumiKopyor. Pesanan kamu sedang diproses.',
    status: 'Berhasil — simulasi',
    icon: BadgeCheck,
    tone: 'emerald',
    method: 'Pembayaran online',
  },
  confirming: {
    title: 'Menunggu Konfirmasi',
    description: 'Status pembayaran perlu dikonfirmasi oleh backend; tidak ada transaksi yang diproses dalam pratinjau ini.',
    status: 'Menunggu konfirmasi — simulasi',
    icon: Clock3,
    tone: 'amber',
    method: 'Pembayaran online',
  },
  pending: {
    title: 'Menunggu Pembayaran',
    description: 'Silakan selesaikan pembayaran sesuai instruksi yang nantinya diberikan oleh Midtrans.',
    status: 'Menunggu — simulasi',
    icon: Clock3,
    tone: 'amber',
    method: 'Pembayaran online',
  },
  failed: {
    title: 'Pembayaran Belum Berhasil',
    description: 'Pembayaran belum dapat diselesaikan. Silakan periksa kembali metode pembayaran atau coba kembali.',
    status: 'Gagal — simulasi',
    icon: CircleAlert,
    tone: 'rose',
    method: 'Pembayaran online',
  },
  expired: {
    title: 'Batas Waktu Pembayaran Berakhir',
    description: 'Status kedaluwarsa ini hanya pratinjau; tidak ada transaksi yang dibuat.',
    status: 'Kedaluwarsa — simulasi',
    icon: Clock3,
    tone: 'rose',
    method: 'Pembayaran online',
  },
  'cod-created': {
    title: 'Pesanan Berhasil Dibuat!',
    description: 'Pesanan kamu telah diterima. Pembayaran dilakukan ketika pesanan sampai di alamat tujuan.',
    status: 'Pesanan COD dibuat — simulasi',
    icon: Truck,
    tone: 'emerald',
    method: 'Bayar di Tempat (COD)',
  },
}

const TONES = {
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-900 ring-amber-200',
  rose: 'bg-rose-50 text-rose-800 ring-rose-200',
}

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const { cartTotal } = useCart()
  const isPreview = import.meta.env.DEV && searchParams.get('preview') === '1'
  const result = isPreview ? RESULTS[searchParams.get('status')] : null
  const Icon = result?.icon
  const amount = location.state?.amount ?? cartTotal

  // BACKEND TODO:
  // Read authoritative transaction status, method, order number, amount, and timestamp from a server-verified order.
  // Handle Midtrans callbacks and pending, successful, failed, and expired states without trusting query parameters.

  if (!result) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
        <CircleAlert className="h-10 w-10 text-amber-700" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-[#113B24]">Hasil pembayaran belum tersedia</h1>
        <p role="status" className="mt-2 text-sm leading-relaxed text-gray-600">
          Belum ada transaksi yang diproses. Status pembayaran hanya dapat ditampilkan setelah
          backend memverifikasi transaksi.
        </p>
        <Link
          to="/checkout"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#14452B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#113B24]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke checkout
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pb-20 md:pt-12">
      <div className={`rounded-3xl p-5 text-center ring-1 sm:p-8 ${TONES[result.tone]}`}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 inline-flex rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wide">
          Pratinjau simulasi frontend · Tidak ada transaksi nyata
        </p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{result.title}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed">{result.description}</p>
      </div>

      <dl className="mt-5 space-y-3 rounded-2xl border border-gray-100 bg-white p-4 text-sm shadow-sm sm:p-6">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Nomor pesanan</dt>
          <dd className="text-right font-semibold text-gray-800">Belum tersedia</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Metode pembayaran</dt>
          <dd className="text-right font-semibold text-gray-800">{result.method}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Total pratinjau keranjang</dt>
          <dd className="text-right font-semibold text-gray-800">{formatCurrency(amount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Tanggal transaksi</dt>
          <dd className="text-right font-semibold text-gray-800">Tidak ada transaksi nyata</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-gray-100 pt-3">
          <dt className="text-gray-500">Status</dt>
          <dd className="text-right font-bold text-[#14452B]">{result.status}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {result.tone === 'rose' ? (
          <Link
            to="/checkout"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#14452B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#113B24]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Coba lagi
          </Link>
        ) : (
          <button
            type="button"
            disabled
            title="Detail pesanan akan tersedia setelah backend terhubung."
            className="min-h-11 flex-1 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-500"
          >
            Lihat Detail Pesanan
          </button>
        )}
        <Link
          to="/"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Kembali ke beranda
        </Link>
      </div>
    </section>
  )
}
