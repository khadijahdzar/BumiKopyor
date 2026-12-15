// frontend/src/pages/CheckoutPage.jsx

import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { BadgeCheck, MapPin, Snowflake, ShieldCheck } from 'lucide-react'
import PaymentMethodSelector from '../components/PaymentMethodSelector'
import { useCart } from '../context/CartContext'
import formatCurrency from '../utils/formatCurrency'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5263'

const SHIPPING = [
  {
    id: 'cold',
    name: 'Rantai Dingin Khusus',
    desc: 'Contoh layanan untuk produk segar dan beku; ketersediaan belum diverifikasi.',
    price: 20000,
  },
  {
    id: 'express',
    name: 'Express Same-Day',
    desc: 'Contoh layanan area tertentu; estimasi belum dikonfirmasi kurir.',
    price: 35000,
  },
  {
    id: 'pickup',
    name: 'Ambil di Sentra / Pickup',
    desc: 'Contoh opsi pickup; lokasi dan jadwal perlu dikonfirmasi.',
    price: 0,
  },
]

const PAYMENT_PREVIEWS = [
  { status: 'success', label: 'Pembayaran berhasil' },
  { status: 'confirming', label: 'Menunggu konfirmasi' },
  { status: 'pending', label: 'Menunggu pembayaran' },
  { status: 'failed', label: 'Pembayaran gagal' },
  { status: 'expired', label: 'Pembayaran kedaluwarsa' },
  { status: 'cod-created', label: 'Pesanan COD dibuat' },
]

const INITIAL_ADDRESS = {
  name: 'Budi Santoso',
  phone: '+62 812-3456-7890',
  street: 'Jl. Merdeka Raya No. 42, RT 01/RW 03',
  district: 'Pati',
  regency: 'Pati',
  province: 'Jawa Tengah',
  postalCode: '59111',
  note: '',
}

function AddressFields({ value, onChange }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-medium text-gray-700">
        Nama penerima
        <input
          required
          name="name"
          value={value.name}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700">
        Nomor telepon
        <input
          required
          type="tel"
          name="phone"
          value={value.phone}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700 sm:col-span-2">
        Alamat lengkap
        <textarea
          required
          name="street"
          rows="2"
          value={value.street}
          onChange={onChange}
          className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700">
        Kecamatan
        <input
          required
          name="district"
          value={value.district}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700">
        Kabupaten
        <input
          required
          name="regency"
          value={value.regency}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700">
        Provinsi
        <input
          required
          name="province"
          value={value.province}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700">
        Kode pos
        <input
          required
          inputMode="numeric"
          name="postalCode"
          value={value.postalCode}
          onChange={onChange}
          className="mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>

      <label className="text-xs font-medium text-gray-700 sm:col-span-2">
        Catatan pengiriman{' '}
        <span className="font-normal text-gray-400">(opsional)</span>
        <textarea
          name="note"
          rows="2"
          value={value.note}
          onChange={onChange}
          className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10"
        />
      </label>
    </div>
  )
}

export default function CheckoutPage() {
  const { items, cartCount, cartTotal } = useCart()
  const navigate = useNavigate()

  const [shippingId, setShippingId] = useState('cold')
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('va')
  const [selectedBank, setSelectedBank] = useState('bca')
  const [selectedEWallet, setSelectedEWallet] = useState('gopay')
  const [codAvailability, setCodAvailability] = useState('unverified')
  const [paymentStatus, setPaymentStatus] = useState('idle')
  const [paymentError, setPaymentError] = useState('')
  const [address, setAddress] = useState(INITIAL_ADDRESS)
  const [addressDraft, setAddressDraft] = useState(INITIAL_ADDRESS)
  const [isEditingAddress, setIsEditingAddress] = useState(false)
  const [addressNotice, setAddressNotice] = useState('')
  const isProcessing = paymentStatus === 'processing'

  // Memuat Snap.js dari Midtrans.
  useEffect(() => {
    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY

    if (!clientKey) {
      return
    }

    if (window.snap) {
      return
    }

    const isProduction =
      import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === 'true'

    let script = document.querySelector(
      'script[data-midtrans-snap="true"]',
    )

    const handleLoad = () => {
      // Snap tersedia setelah script berhasil dimuat.
    }

    const handleError = () => {
      console.error('Gagal memuat Midtrans Snap.js.')
    }

    const isNewScript = !script

    if (!script) {
      script = document.createElement('script')
      script.src = isProduction
        ? 'https://app.midtrans.com/snap/snap.js'
        : 'https://app.sandbox.midtrans.com/snap/snap.js'

      script.setAttribute('data-client-key', clientKey)
      script.setAttribute('data-midtrans-snap', 'true')
      script.async = true
    }

    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleError)

    if (isNewScript) {
      document.body.appendChild(script)
    }

    return () => {
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleError)
    }
  }, [])

  if (items.length === 0) {
    return <Navigate to="/keranjang" replace />
  }

  const shipping =
    SHIPPING.find((option) => option.id === shippingId) || SHIPPING[0]

  const shippingCost = shipping.price
  const serviceFee = 1500
  const grandTotal = cartTotal + shippingCost + serviceFee

  const isCodBlocked =
    selectedPaymentMethod === 'cod' &&
    codAvailability !== 'available'

  const confirmLabel =
    selectedPaymentMethod === 'cod'
      ? 'Buat Pesanan'
      : 'Bayar Sekarang'

  const fullAddress = `${address.street}, Kec. ${address.district}, Kab. ${address.regency}, ${address.province} ${address.postalCode}`

  const addressSummary =
    `${address.name} · ${address.phone} · ${fullAddress}`

  const selectPaymentMethod = (method) => {
    setSelectedPaymentMethod(method)
    setPaymentStatus('idle')
    setPaymentError('')
  }

  const updateAddressDraft = (event) => {
    setAddressDraft((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const saveAddressDraft = (event) => {
    event.preventDefault()

    setAddress(addressDraft)
    setCodAvailability('unverified')
    setPaymentStatus('idle')
    setPaymentError('')
    setIsEditingAddress(false)

    setAddressNotice(
      'Perubahan alamat hanya tersimpan sementara di halaman ini; belum disimpan ke akun.',
    )
  }

  // Meminta transaksi ke backend, lalu membuka Snap.
  const handleConfirmPayment = async () => {
    if (isProcessing || isCodBlocked) return

    setPaymentError('')

    if (selectedPaymentMethod === 'cod') {
      setPaymentStatus('blocked')
      setPaymentError(
        'COD belum terhubung dengan layanan pengiriman. Silakan gunakan pembayaran online.',
      )
      return
    }

    if (!import.meta.env.VITE_MIDTRANS_CLIENT_KEY) {
      setPaymentStatus('blocked')
      setPaymentError(
        'Midtrans Client Key belum diatur di frontend/.env.local.',
      )
      return
    }

    if (!window.snap || typeof window.snap.pay !== 'function') {
      setPaymentStatus('blocked')
      setPaymentError(
        'Midtrans Snap belum siap. Periksa koneksi internet dan Client Key, lalu muat ulang halaman.',
      )
      return
    }

    setPaymentStatus('processing')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/payments/create`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            items: items.map((item) => ({
              id: item.id,
              quantity: item.quantity,
            })),
            selectedPaymentMethod,
            selectedBank,
            selectedEWallet,
            shippingId,
            address: {
              name: address.name,
              phone: address.phone,
              street: address.street,
              district: address.district,
              regency: address.regency,
              province: address.province,
              postalCode: address.postalCode,
              note: address.note,
            },
          }),
        },
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.message || 'Backend gagal membuat transaksi.',
        )
      }

      if (!data.token || !data.orderId) {
        throw new Error(
          'Backend tidak mengembalikan Snap Token atau Order ID.',
        )
      }

      const paymentResultUrl =
        `/pembayaran/hasil?order_id=${encodeURIComponent(data.orderId)}`

      // Callback browser hanya untuk navigasi.
      // Status final tetap diperiksa oleh PaymentResultPage ke backend.
      window.snap.pay(data.token, {
        language: 'id',

        onSuccess: () => {
          navigate(paymentResultUrl)
        },

        onPending: () => {
          navigate(paymentResultUrl)
        },

        onError: () => {
          navigate(paymentResultUrl)
        },

        onClose: () => {
          navigate(paymentResultUrl)
        },
      })
    } catch (error) {
      setPaymentStatus('idle')

      setPaymentError(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat membuat pembayaran.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-40 pt-4 sm:px-5 sm:pt-6 md:px-8 md:pb-16 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#28633d]">
            Detail Checkout
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
            Selesaikan Pesanan
          </h1>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-400 sm:text-xs">
          <Link
            to="/keranjang"
            className="rounded-full bg-gray-100 px-2.5 py-1 hover:text-[#795548]"
          >
            1. Keranjang
          </Link>

          <span aria-hidden="true">→</span>

          <span className="rounded-full bg-[#795548] px-2.5 py-1 text-white">
            2. Checkout
          </span>

          <span aria-hidden="true" className="hidden sm:inline">
            →
          </span>

          <span className="hidden rounded-full bg-gray-100 px-2.5 py-1 sm:inline">
            3. Selesai
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-gray-900">
                    Informasi Pengiriman
                  </h2>

                  <p className="mt-1 text-sm font-semibold text-[#113B24]">
                    {address.name}{' '}
                    <span className="font-normal text-gray-500">
                      · {address.phone}
                    </span>
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {fullAddress}
                  </p>

                  {address.note && (
                    <p className="mt-1 text-xs text-gray-500">
                      Catatan: {address.note}
                    </p>
                  )}

                  <span className="mt-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    Contoh alamat
                  </span>
                </div>
              </div>

              {!isEditingAddress && (
                <button
                  type="button"
                  className="min-h-10 shrink-0 rounded-lg px-2 text-xs font-semibold text-[#795548] hover:bg-[#f5f0ee]"
                  onClick={() => {
                    setAddressDraft(address)
                    setAddressNotice('')
                    setIsEditingAddress(true)
                  }}
                >
                  Ubah Alamat
                </button>
              )}
            </div>

            {isEditingAddress && (
              <form
                onSubmit={saveAddressDraft}
                className="mt-4 border-t border-gray-100 pt-4"
              >
                <AddressFields
                  value={addressDraft}
                  onChange={updateAddressDraft}
                />

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingAddress(false)}
                    className="min-h-11 rounded-xl border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="min-h-11 rounded-xl bg-[#14452B] px-4 text-sm font-semibold text-white hover:bg-[#113B24]"
                  >
                    Simpan Sementara
                  </button>
                </div>
              </form>
            )}

            {addressNotice && (
              <p
                role="status"
                className="mt-3 text-xs leading-relaxed text-amber-800"
              >
                {addressNotice}
              </p>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-4 py-3 sm:px-5">
              <h2 className="text-sm font-bold text-gray-900">
                Ringkasan Produk{' '}
                <span className="font-medium text-gray-400">
                  ({cartCount} item)
                </span>
              </h2>
            </div>

            <ul className="divide-y divide-gray-50">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#eef2eb]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-1 text-center text-[8px] font-medium text-gray-500">
                        {(item.imageLabel || item.name).slice(0, 14)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-gray-900">
                      {item.name}
                    </p>

                    <p className="mt-0.5 text-[11px] text-gray-500">
                      {item.priceLabel || item.unitDetail} ·{' '}
                      {formatCurrency(item.price)} {item.unit}
                    </p>

                    <p className="text-[11px] text-gray-500">
                      Jumlah: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-right text-sm font-bold text-[#113B24]">
                    {formatCurrency(item.price * item.quantity)}
                    <span className="mt-0.5 block text-[10px] font-normal text-gray-500">
                      Subtotal
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <Snowflake
                className="h-4 w-4 text-cyan-700"
                aria-hidden="true"
              />

              <h2 className="text-sm font-bold text-gray-900">
                Informasi Pengiriman & Logistik
              </h2>
            </div>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Biaya dan layanan berikut hanya contoh tampilan, belum merupakan
              penawaran kurir.
            </p>

            <fieldset className="mt-3 space-y-2">
              <legend className="sr-only">
                Pilih opsi pengiriman contoh
              </legend>

              {SHIPPING.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    shippingId === option.id
                      ? 'border-[#795548] bg-[#f5f0ee]/70'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={option.id}
                    checked={shippingId === option.id}
                    onChange={() => setShippingId(option.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#795548]"
                  />

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-900">
                      {option.name}

                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[9px] font-bold uppercase text-gray-600">
                        Contoh
                      </span>
                    </span>

                    <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">
                      {option.desc}
                    </span>
                  </span>

                  <span className="shrink-0 text-right text-xs font-bold text-[#113B24]">
                    {option.price === 0
                      ? 'Rp 0'
                      : formatCurrency(option.price)}
                  </span>
                </label>
              ))}
            </fieldset>
          </section>

          <PaymentMethodSelector
            selectedPaymentMethod={selectedPaymentMethod}
            onSelectPaymentMethod={selectPaymentMethod}
            selectedBank={selectedBank}
            onSelectBank={setSelectedBank}
            selectedEWallet={selectedEWallet}
            onSelectEWallet={setSelectedEWallet}
            codAvailability={codAvailability}
            onCodAvailabilityChange={(value) => {
              setCodAvailability(value)
              setPaymentError('')
              setPaymentStatus('idle')
            }}
            addressSummary={addressSummary}
          />
        </div>

        <aside className="h-fit lg:sticky lg:top-28">
          <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="text-sm font-bold text-gray-900">
              Ringkasan Pembayaran
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3 text-gray-600">
                <dt>Subtotal produk</dt>
                <dd className="shrink-0 font-semibold text-gray-900">
                  {formatCurrency(cartTotal)}
                </dd>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <dt>Ongkir contoh ({shipping.name.split(' ')[0]})</dt>
                <dd className="shrink-0 font-semibold text-gray-900">
                  {shipping.price === 0
                    ? 'Rp 0'
                    : formatCurrency(shippingCost)}
                </dd>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <dt>Biaya layanan contoh</dt>
                <dd className="shrink-0 font-semibold text-gray-900">
                  {formatCurrency(serviceFee)}
                </dd>
              </div>

              {selectedPaymentMethod === 'cod' && (
                <div className="flex justify-between gap-3 text-gray-600">
                  <dt>Biaya tambahan COD</dt>
                  <dd className="shrink-0 text-right font-medium">
                    Belum ditetapkan
                  </dd>
                </div>
              )}

              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between gap-3">
                  <dt className="font-bold text-gray-900">
                    Total contoh
                  </dt>

                  <dd className="shrink-0 text-lg font-bold text-[#113B24]">
                    {formatCurrency(grandTotal)}
                  </dd>
                </div>
              </div>
            </dl>

            <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
              Backend memvalidasi ulang harga produk, ongkir contoh, biaya
              layanan, dan total transaksi sebelum meminta Snap Token.
            </p>

            {paymentError && (
              <p
                id="payment-action-status"
                role="alert"
                className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900"
              >
                {paymentError}
              </p>
            )}

            <motion.button
              type="button"
              whileTap={
                isCodBlocked || isProcessing
                  ? undefined
                  : { scale: 0.98 }
              }
              onClick={handleConfirmPayment}
              disabled={isProcessing || isCodBlocked}
              className="mt-5 min-h-12 w-full rounded-2xl bg-[#795548] px-3 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#5d4037] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 disabled:shadow-none"
            >
              {isProcessing
                ? 'Memproses...'
                : `${confirmLabel} · ${formatCurrency(grandTotal)}`}
            </motion.button>

            {selectedPaymentMethod === 'cod' && isCodBlocked && (
              <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-500">
                Ketersediaan COD belum dikonfirmasi oleh backend.
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { icon: BadgeCheck, label: 'Mitra contoh' },
                { icon: Snowflake, label: 'Rantai dingin' },
                { icon: ShieldCheck, label: 'Metode aman' },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F7F9F6] px-2 py-1 text-[10px] font-medium text-gray-600"
                >
                  <Icon
                    className="h-3 w-3 text-[#14452B]"
                    aria-hidden="true"
                  />
                  {label}
                </span>
              ))}
            </div>

            {import.meta.env.DEV && (
              <details className="mt-4 rounded-xl border border-dashed border-gray-300 p-3">
                <summary className="cursor-pointer text-xs font-semibold text-gray-700">
                  Pratinjau hasil pembayaran (simulasi developer)
                </summary>

                <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                  Hanya untuk memeriksa tampilan status. Tidak membuat
                  pesanan atau transaksi Midtrans.
                </p>

                <div className="mt-2 grid gap-1.5">
                  {PAYMENT_PREVIEWS.map((preview) => (
                    <button
                      key={preview.status}
                      type="button"
                      onClick={() =>
                        navigate(
                          `/pembayaran/hasil?preview=1&status=${preview.status}`,
                          {
                            state: { amount: grandTotal },
                          },
                        )
                      }
                      className="min-h-9 rounded-lg bg-gray-50 px-3 text-left text-xs font-medium text-gray-700 hover:bg-gray-100"
                    >
                      {preview.label}
                    </button>
                  ))}
                </div>
              </details>
            )}
          </div>
        </aside>
      </div>

      <div
        className="fixed inset-x-0 z-40 border-t border-gray-100 bg-white/95 px-4 py-3 backdrop-blur md:hidden"
        style={{ bottom: 'calc(64px + env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] text-gray-500">
              Total contoh
            </p>

            <p className="text-base font-bold text-[#113B24]">
              {formatCurrency(grandTotal)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirmPayment}
            disabled={isProcessing || isCodBlocked}
            className="min-h-11 shrink-0 rounded-xl bg-[#795548] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5d4037] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
          >
            {isProcessing ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
