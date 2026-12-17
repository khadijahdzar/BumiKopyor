import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Clock3, CircleAlert, ArrowLeft } from 'lucide-react'
import { apiRequest } from '../utils/apiClient'
import formatCurrency from '../utils/formatCurrency'

const RESULT_STATES = {
  success: {
    title: 'Pembayaran Berhasil!',
    description: 'Pembayaran telah dikonfirmasi oleh backend.',
    status: 'Berhasil',
    icon: BadgeCheck,
    tone: 'emerald',
  },
  pending: {
    title: 'Menunggu Pembayaran',
    description: 'Selesaikan pembayaran sesuai instruksi Midtrans.',
    status: 'Menunggu pembayaran',
    icon: Clock3,
    tone: 'amber',
  },
  failed: {
    title: 'Pembayaran Belum Berhasil',
    description: 'Transaksi tidak berhasil. Periksa status melalui halaman Midtrans atau hubungi dukungan.',
    status: 'Gagal',
    icon: CircleAlert,
    tone: 'rose',
  },
}

const TONES = {
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-900 ring-amber-200',
  rose: 'bg-rose-50 text-rose-800 ring-rose-200',
}

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('order_id') || searchParams.get('orderId')
  const [transaction, setTransaction] = useState(null)
  const [loading, setLoading] = useState(Boolean(orderId))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!orderId) return
    let active = true
    apiRequest(`/api/payments/${encodeURIComponent(orderId)}`)
      .then((result) => {
        if (active) setTransaction(result)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Status transaksi gagal diverifikasi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [orderId])

  const paymentStatus = (transaction?.status || '').toLowerCase()
  const statusKey = ['settlement', 'capture', 'success', 'paid'].includes(paymentStatus)
    ? 'success'
    : paymentStatus === 'pending' || paymentStatus === 'authorize'
      ? 'pending'
      : ['expire', 'cancel', 'deny', 'failure', 'refund', 'partial_refund'].includes(paymentStatus)
        ? 'failed'
        : null
  const result = statusKey ? RESULT_STATES[statusKey] : null
  const Icon = result?.icon

  if (!result) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
        <CircleAlert className="h-10 w-10 text-amber-700" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-[#113B24]">{loading ? 'Memeriksa pembayaran...' : 'Hasil pembayaran belum tersedia'}</h1>
        <p role="status" className="mt-2 text-sm leading-relaxed text-gray-600">
          {error || (loading
            ? 'Backend sedang memverifikasi transaksi dengan Midtrans.'
            : 'Status pembayaran hanya tersedia melalui tautan transaksi yang telah diverifikasi backend.')}
        </p>
        <Link
          to="/produk"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#14452B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#113B24]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke produk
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
        <p className="mt-4 inline-flex rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wide">Status terverifikasi backend</p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{result.title}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed">{result.description}</p>
      </div>

      <dl className="mt-5 space-y-3 rounded-2xl border border-gray-100 bg-white p-4 text-sm shadow-sm sm:p-6">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Nomor pesanan</dt>
          <dd className="text-right font-semibold text-gray-800">{transaction.orderId}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Metode pembayaran</dt>
          <dd className="text-right font-semibold text-gray-800">{transaction.paymentType || 'Pembayaran online'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Total transaksi</dt>
          <dd className="text-right font-semibold text-gray-800">{formatCurrency(transaction.amount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Tanggal transaksi</dt>
          <dd className="text-right font-semibold text-gray-800">{transaction.transactionTime || 'Belum tersedia'}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-gray-100 pt-3">
          <dt className="text-gray-500">Status</dt>
          <dd className="text-right font-bold text-[#14452B]">{result.status} ({transaction.status})</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link to="/profil" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#14452B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#113B24]">Lihat Riwayat Pesanan</Link>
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
