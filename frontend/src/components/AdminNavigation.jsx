import { NavLink } from 'react-router-dom'
import { BookOpen, ClipboardList, LayoutDashboard, Package, Users } from 'lucide-react'

const ITEMS = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/produk', label: 'Kelola Produk', icon: Package },
  { to: '/admin/pesanan', label: 'Lihat Pesanan', icon: ClipboardList },
  { to: '/admin/mitra', label: 'Verifikasi Mitra', icon: Users },
  { to: '/admin/edukasi', label: 'Update Edukasi', icon: BookOpen },
]

export default function AdminNavigation() {
  return (
    <nav
      aria-label="Navigasi admin"
      className="rounded-full border border-[#e5ebe5] bg-white p-1.5 shadow-[0_4px_20px_rgba(17,59,36,0.06)]"
    >
      <div className="scrollbar-none flex items-center gap-1 overflow-x-auto">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold transition sm:px-3.5 ${
                isActive
                  ? 'bg-[#14452B] text-white shadow-sm'
                  : 'text-[#42534a] hover:bg-[#eef4ef] hover:text-[#14452B]'
              }`
            }
          >
            {() => (
              <>
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
