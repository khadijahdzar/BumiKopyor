import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Leaf, ShoppingCart, User, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/produk', label: 'Produk' },
  { to: '/kebun', label: 'Kebun' },
  { to: '/edukasi', label: 'Edukasi' },
]

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const { cartCount } = useCart()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/90 shadow-sm backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold tracking-tight text-[#113B24] sm:text-base">
            BumiKopyor
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#65a30d] text-white shadow-sm'
                    : 'text-gray-600 hover:bg-[#65a30d]/10 hover:text-[#65a30d]'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/keranjang"
            className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[#113B24] transition hover:bg-[#65a30d]/10"
            aria-label="Keranjang"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#65a30d] px-1 text-[10px] font-bold text-white">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          <div className="relative hidden sm:block" ref={menuRef}>
            {user ? (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <Link to="/admin" className="rounded-full bg-[#65a30d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4d7c0f]">
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EBF3EE] text-[#14452B]"
                >
                  <User className="h-4 w-4" />
                </button>
                {open && (
                  <div className="absolute right-0 top-11 z-50 min-w-[160px] rounded-2xl border border-gray-100 bg-white py-2 shadow-lg">
                    <p className="px-4 py-1.5 text-xs text-gray-500">{user.email || user.name}</p>
                    <button
                      type="button"
                      onClick={logout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/masuk"
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-[#65a30d]/10"
                >
                  Masuk
                </Link>
                <Link
                  to="/masuk"
                  className="rounded-full bg-[#65a30d] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#4d7c0f]"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#113B24] md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#EBF3EE] text-[#14452B]' : 'text-gray-700'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <Link to="/admin" className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#14452B]">
                Dashboard Admin
              </Link>
            )}
            {!user && (
              <Link to="/masuk" className="mt-2 rounded-xl bg-[#65a30d] px-3 py-2.5 text-center text-sm font-semibold text-white">
                Masuk / Daftar
              </Link>
            )}
            {user && (
              <button
                type="button"
                onClick={logout}
                className="mt-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600"
              >
                Keluar
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
