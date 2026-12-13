// frontend/src/components/AdminBadge.jsx
const STATUS_STYLES = {
  Aktif: 'bg-[#e8f6df] text-[#4e7a24]',
  Tersedia: 'bg-[#e8f6df] text-[#4e7a24]',
  'Pre-Order': 'bg-[#fff2df] text-[#9a6b24]',
  'Perlu Dikemas': 'bg-[#ffebe3] text-[#a65f44]',
  'Menunggu Bayar': 'bg-[#fff1df] text-[#a8752e]',
  Dikirim: 'bg-[#def5ee] text-[#24765c]',
  Selesai: 'bg-[#e8f6df] text-[#4e7a24]',
  Dibatalkan: 'bg-[#fee9e7] text-[#ad514c]',
  'Menunggu Verifikasi': 'bg-[#ffebe3] text-[#a65f44]',
  Disetujui: 'bg-[#e8f6df] text-[#4e7a24]',
  Ditolak: 'bg-[#fee9e7] text-[#ad514c]',
  Terbit: 'bg-[#e8f6df] text-[#4e7a24]',
  Draft: 'bg-[#fff1df] text-[#a8752e]',
}

export default function AdminBadge({ children, className = '' }) {
  const color = STATUS_STYLES[children] || 'bg-[#eef2ee] text-[#66736a]'

  return (
    <span className={`inline-flex w-fit items-center rounded-full px-2 py-1 text-[9px] font-semibold leading-none ${color} ${className}`}>
      {children}
    </span>
  )
}
