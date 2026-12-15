// frontend/src/pages/PaymentResultPage.jsx
import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck,
  Clock3,
  CircleAlert,
  RotateCcw,
  ArrowLeft,
  Truck,
} from 'lucide-react'

import formatCurrency from '../utils/formatCurrency'
import { useCart } from '../context/CartContext'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5263'

const RESULTS = {
  success: {
    title: 'Pembayaran Berhasil!',
    description:
      'Terima kasih telah berbelanja di BumiKopyor. Pembayaran telah dikonfirmasi oleh backend.',
    status: 'Berhasil',
    icon: BadgeCheck,
    tone: 'emerald',
    method: 'Pembayaran online',
  },

  confirming: {
    title: 'Menunggu Konfirmasi',
    description:
      'Status pembayaran sedang diperiksa oleh backend.',
    status: 'Menunggu konfirmasi',
    icon: Clock3,
    tone: 'amber',
    method: 'Pembayaran online',
  },

  pending: {
    title: 'Menunggu Pembayaran',
    description:
      'Silakan selesaikan pembayaran sesuai instruksi dari Midtrans.',
    status: 'Menunggu pembayaran',
    icon: Clock3,
    tone: 'amber',
    method: 'Pembayaran online',
  },

  failed: {
    title: 'Pembayaran Belum Berhasil',
    description:
      'Pembayaran belum berhasil. Periksa metode pembayaran atau coba transaksi kembali.',
    status: 'Gagal',
    icon: CircleAlert,
    tone: 'rose',
    method: 'Pembayaran online',
  },

  expired: {
    title: 'Batas Waktu Pembayaran Berakhir',
    description:
      'Transaksi telah melewati batas waktu pembayaran.',
    status: 'Kedaluwarsa',
    icon: Clock3,
    tone: 'rose',
    method: 'Pembayaran online',
  },

  'cod-created': {
    title: 'Pesanan Berhasil Dibuat!',
    description:
      'Pesanan COD hanya ditampilkan sebagai pratinjau. Belum ada pesanan COD nyata yang dibuat.',
    status: 'Pratinjau COD',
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
  const { cartTotal, clearCart } = useCart()

  const isPreview =
    import.meta.env.DEV &&
    searchParams.get('preview') === '1'

  const orderId = searchParams.get('order_id')

  const [livePaymentStatus, setLivePaymentStatus] = useState(null)
  const [livePayment, setLivePayment] = useState(null)
  const [paymentCheckMessage, setPaymentCheckMessage] = useState(
    'Sedang memeriksa status pembayaran...',
  )

  // Memeriksa status transaksi langsung melalui backend.
  useEffect(() => {
    if (isPreview || !orderId) {
      return
    }

    let isActive = true
    let timeoutId

    const checkPaymentStatus = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/payments/${encodeURIComponent(orderId)}`,
          {
            method: 'GET',
            credentials: 'include',
          },
        )

        const data = await response.json().catch(() => ({}))

        if (!isActive) return

        if (response.status === 404) {
          setPaymentCheckMessage(
            data.message || 'Pesanan tidak ditemukan.',
          )
          return
        }

        if (!response.ok) {
          throw new Error(
            data.message || 'Gagal memeriksa status pembayaran.',
          )
        }

        setLivePayment(data)
        setLivePaymentStatus(data.status)

        if (data.status === 'pending') {
          setPaymentCheckMessage(
            'Pembayaran belum selesai. Status akan diperiksa kembali secara otomatis.',
          )

          timeoutId = setTimeout(checkPaymentStatus, 5000)
        } else {
          setPaymentCheckMessage(
            'Status pembayaran berhasil diperiksa oleh backend.',
          )
        }
      } catch (error) {
        if (!isActive) return

        setPaymentCheckMessage(
          error instanceof Error
            ? error.message
            : 'Gagal memeriksa status pembayaran.',
        )

        timeoutId = setTimeout(checkPaymentStatus, 7000)
      }
    }

    checkPaymentStatus()

    return () => {
      isActive = false
      clearTimeout(timeoutId)
    }
  }, [orderId, isPreview])

  const resultKey = isPreview
    ? searchParams.get('status')
    : livePaymentStatus === 'paid'
      ? 'success'
      : livePaymentStatus

  const result = resultKey ? RESULTS[resultKey] : null
  const Icon = result?.icon

  const amount =
    livePayment?.amount ??
    location.state?.amount ??
    cartTotal

  const displayedMethod =
    livePayment?.paymentType || result?.method

  // Kosongkan keranjang hanya setelah backend mengonfirmasi pembayaran.
  useEffect(() => {
    if (!isPreview && livePaymentStatus === 'paid') {
      clearCart()
    }
  }, [isPreview, livePaymentStatus, clearCart])

  if (!result) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
        <CircleAlert
          className="h-10 w-10 text-amber-700"
          aria-hidden="true"
        />

        <h1 className="mt-4 text-2xl font-bold text-[#113B24]">
          Hasil pembayaran belum tersedia
        </h1>

        <p role="status" className="mt-2 text-sm leading-relaxed text-gray-600">
          {orderId
            ? paymentCheckMessage
            : 'Belum ada transaksi yang diproses. Status pembayaran hanya dapat ditampilkan setelah backend memverifikasi transaksi.'}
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
      <div
        className={`rounded-3xl p-5 text-center ring-1 sm:p-8 ${TONES[result.tone]}`}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-4 inline-flex rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wide">
          {isPreview
            ? 'Pratinjau simulasi frontend · Tidak ada transaksi nyata'
            : 'Status diperiksa oleh backend'}
        </p>

        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
          {result.title}
        </h1>

        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed">
          {result.description}
        </p>

        {!isPreview && livePaymentStatus === 'pending' && (
          <p className="mt-3 text-xs leading-relaxed">
            {paymentCheckMessage}
          </p>
        )}
      </div>

      <dl className="mt-5 space-y-3 rounded-2xl border border-gray-100 bg-white p-4 text-sm shadow-sm sm:p-6">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Nomor pesanan</dt>

          <dd className="break-all text-right font-semibold text-gray-800">
            {orderId || 'Belum tersedia'}
          </dd>
        </div>

        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Metode pembayaran</dt>

          <dd className="text-right font-semibold text-gray-800">
            {displayedMethod || 'Belum tersedia'}
          </dd>
        </div>

        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">
            {isPreview ? 'Total pratinjau keranjang' : 'Total transaksi'}
          </dt>

          <dd className="text-right font-semibold text-gray-800">
            {formatCurrency(amount)}
          </dd>
        </div>

        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Tanggal transaksi</dt>

          <dd className="text-right font-semibold text-gray-800">
            {livePayment?.transactionTime ||
              (isPreview
                ? 'Tidak ada transaksi nyata'
                : 'Belum tersedia')}
          </dd>
        </div>

        <div className="flex justify-between gap-4 border-t border-gray-100 pt-3">
          <dt className="text-gray-500">Status</dt>

          <dd className="text-right font-bold text-[#14452B]">
            {result.status}
          </dd>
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
            title="Detail pesanan akan tersedia setelah modul pesanan terhubung ke database."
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
