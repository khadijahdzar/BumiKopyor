import { NavLink } from 'react-router-dom'
import { BookOpen, ClipboardList, LayoutDashboard, Package, Users } from 'lucide-react'

// BACKEND TODO:
// Replace sample notification badges with role-protected counts for pending orders and partner applications.
const ITEMS = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/produk', label: 'Kelola Produk', icon: Package },
  { to: '/admin/pesanan', label: 'Lihat Pesanan', icon: ClipboardList, badge: '12' },
  { to: '/admin/mitra', label: 'Verifikasi Mitra', icon: Users, badge: '3' },
  { to: '/admin/edukasi', label: 'Update Edukasi', icon: BookOpen },
]

export default function AdminNavigation() {
  return (
    <nav
      aria-label="Navigasi admin"
      className="rounded-full border border-[#e5ebe5] bg-white p-1.5 shadow-[0_4px_20px_rgba(17,59,36,0.06)]"
    >
      <div className="scrollbar-none flex items-center gap-1 overflow-x-auto">
        {ITEMS.map(({ to, label, icon: Icon, badge, end }) => (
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
            {({ isActive }) => (
              <>
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>{label}</span>
                {badge && (
                  <span
                    className={`min-w-4 rounded-full px-1 text-center text-[9px] leading-4 ${
                      isActive ? 'bg-white/15 text-white' : 'bg-[#edf4ee] text-[#28633d]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
