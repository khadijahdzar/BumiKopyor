import {
  Building2,
  CreditCard,
  Landmark,
  QrCode,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react'

const BANKS = [
  { id: 'bca', name: 'BCA Virtual Account', code: 'BCA' },
  { id: 'mandiri', name: 'Mandiri Virtual Account', code: 'MANDIRI' },
  { id: 'bni', name: 'BNI Virtual Account', code: 'BNI' },
  { id: 'bri', name: 'BRI Virtual Account', code: 'BRI' },
]

const EWALLETS = [
  { id: 'gopay', name: 'GoPay' },
  { id: 'shopeepay', name: 'ShopeePay' },
]

function PaymentOption({ id, selected, title, description, icon: Icon, onSelect, children }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border transition ${
        selected ? 'border-[#14452B] bg-[#F3F8F4]' : 'border-gray-200 bg-white'
      }`}
    >
      <label htmlFor={`payment-${id}`} className="flex cursor-pointer items-start gap-3 p-4">
        <input
          id={`payment-${id}`}
          name="payment-method"
          type="radio"
          checked={selected}
          onChange={onSelect}
          className="mt-1 h-4 w-4 shrink-0 accent-[#14452B]"
        />
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-gray-900">{title}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">{description}</span>
        </span>
      </label>
      {selected && children && (
        <div className="border-t border-gray-200/80 px-4 pb-4 pt-3 sm:ml-[4.25rem] sm:pl-0">
          {children}
        </div>
      )}
    </div>
  )
}

export default function PaymentMethodSelector({
  selectedPaymentMethod,
  onSelectPaymentMethod,
  selectedBank,
  onSelectBank,
  selectedEWallet,
  onSelectEWallet,
  codAvailability,
  onCodAvailabilityChange,
  addressSummary,
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="text-sm font-bold text-gray-900">Metode Pembayaran</h2>
        <p className="mt-1 text-xs text-gray-500">
          Pembayaran online disiapkan untuk Midtrans. Belum ada pembayaran yang diproses.
        </p>
      </div>

      <div className="mt-4">
        <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#14452B]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Online · Midtrans
        </h3>
        <fieldset className="space-y-2.5">
          <legend className="sr-only">Pilih metode pembayaran online</legend>

          <PaymentOption
            id="va"
            selected={selectedPaymentMethod === 'va'}
            title="Transfer Virtual Account"
            description="BCA, Mandiri, BNI, BRI"
            icon={Landmark}
            onSelect={() => onSelectPaymentMethod('va')}
          >
            <fieldset>
              <legend className="text-xs font-semibold text-gray-700">Pilih bank</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {BANKS.map((bank) => (
                  <label
                    key={bank.id}
                    htmlFor={`bank-${bank.id}`}
                    className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                      selectedBank === bank.id
                        ? 'border-[#14452B] bg-white text-[#14452B]'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <input
                      id={`bank-${bank.id}`}
                      type="radio"
                      name="virtual-account-bank"
                      value={bank.id}
                      checked={selectedBank === bank.id}
                      onChange={() => onSelectBank(bank.id)}
                      className="h-4 w-4 shrink-0 accent-[#14452B]"
                    />
                    <span className="inline-flex h-7 min-w-10 items-center justify-center rounded-md bg-[#F3F7F4] px-1.5 text-[9px] font-extrabold tracking-wide text-[#14452B]">
                      {bank.code}
                    </span>
                    <span className="font-medium">{bank.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p role="status" className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-gray-500">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#14452B]" aria-hidden="true" />
              Nomor Virtual Account hanya dapat ditampilkan setelah backend menerima Snap Token.
            </p>
          </PaymentOption>

          <PaymentOption
            id="qris"
            selected={selectedPaymentMethod === 'qris'}
            title="QRIS"
            description="GoPay, ShopeePay, dan aplikasi lain yang mendukung QRIS"
            icon={QrCode}
            onSelect={() => onSelectPaymentMethod('qris')}
          >
            <div className="flex items-start gap-3 rounded-xl border border-dashed border-gray-300 bg-white p-3">
              <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-gray-600">
                QR pembayaran akan tersedia setelah transaksi dibuat oleh backend. Tidak ada QR
                transaksi pada pratinjau ini.
              </p>
            </div>
          </PaymentOption>

          <PaymentOption
            id="ewallet"
            selected={selectedPaymentMethod === 'ewallet'}
            title="E-Wallet"
            description="GoPay, ShopeePay, atau metode lain jika diaktifkan pada akun Midtrans"
            icon={Wallet}
            onSelect={() => onSelectPaymentMethod('ewallet')}
          >
            <fieldset>
              <legend className="text-xs font-semibold text-gray-700">Pilih e-wallet</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {EWALLETS.map((wallet) => (
                  <label
                    key={wallet.id}
                    htmlFor={`wallet-${wallet.id}`}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selectedEWallet === wallet.id
                        ? 'border-[#14452B] bg-white text-[#14452B]'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <input
                      id={`wallet-${wallet.id}`}
                      type="radio"
                      name="ewallet-provider"
                      value={wallet.id}
                      checked={selectedEWallet === wallet.id}
                      onChange={() => onSelectEWallet(wallet.id)}
                      className="h-4 w-4 shrink-0 accent-[#14452B]"
                    />
                    {wallet.name}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Metode yang benar-benar aktif mengikuti konfigurasi Midtrans dari backend.
              </p>
            </fieldset>
          </PaymentOption>

          <PaymentOption
            id="card"
            selected={selectedPaymentMethod === 'card'}
            title="Kartu Kredit / Debit"
            description="Visa, Mastercard"
            icon={CreditCard}
            onSelect={() => onSelectPaymentMethod('card')}
          >
            <p className="rounded-xl bg-white px-3 py-2.5 text-xs leading-relaxed text-gray-600">
              Informasi kartu tidak dimasukkan atau disimpan di halaman ini. Jika tersedia,
              pembayaran kartu akan ditangani oleh halaman/komponen resmi Midtrans.
            </p>
          </PaymentOption>
        </fieldset>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#14452B]">
          <Truck className="h-4 w-4" aria-hidden="true" />
          Offline
        </h3>
        <PaymentOption
          id="cod"
          selected={selectedPaymentMethod === 'cod'}
          title="Bayar di Tempat (COD)"
          description="Tersedia hanya untuk area pengiriman yang mendukung"
          icon={Truck}
          onSelect={() => onSelectPaymentMethod('cod')}
        >
          <div className="space-y-3">
            <div className="rounded-xl bg-white p-3">
              <p className="text-xs font-semibold text-gray-800">Alamat pengiriman</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">{addressSummary}</p>
            </div>

            {codAvailability === 'available' ? (
              <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2.5 text-xs leading-relaxed text-emerald-800">
                Area ini ditandai tersedia dalam simulasi lokal. Pesanan COD tetap belum dapat
                dibuat tanpa backend.
              </p>
            ) : codAvailability === 'unavailable' ? (
              <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                Maaf, metode COD belum tersedia untuk alamat pengiriman ini. Silakan pilih metode
                pembayaran online.
              </p>
            ) : (
              <p role="status" className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                Ketersediaan COD belum dapat dikonfirmasi untuk alamat ini. Silakan pilih metode
                pembayaran online.
              </p>
            )}

            <div className="rounded-xl border border-gray-100 bg-white px-3 py-2.5 text-xs text-gray-600">
              <p>Pembayaran dilakukan saat pesanan diterima.</p>
              <p className="mt-1">Biaya tambahan COD belum ditetapkan dan tidak termasuk dalam total.</p>
            </div>

            {import.meta.env.DEV && (
              <label className="block rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-3 text-xs text-amber-950">
                <span className="font-semibold">Simulasi ketersediaan COD (development)</span>
                <select
                  aria-label="Simulasi ketersediaan COD"
                  value={codAvailability}
                  onChange={(event) => onCodAvailabilityChange(event.target.value)}
                  className="mt-2 block min-h-10 w-full rounded-lg border border-amber-200 bg-white px-3 text-gray-800"
                >
                  <option value="unverified">Belum diverifikasi</option>
                  <option value="available">Tersedia — simulasi</option>
                  <option value="unavailable">Tidak tersedia — simulasi</option>
                </select>
                <span className="mt-2 block leading-relaxed">
                  Pilihan ini hanya untuk melihat UI; tidak memeriksa alamat nyata dan tidak membuat
                  pesanan.
                </span>
              </label>
            )}
          </div>
        </PaymentOption>
      </div>
    </section>
  )
}
