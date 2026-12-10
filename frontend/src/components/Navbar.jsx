import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Leaf, ShoppingCart, User, LogOut, Shield } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

gsap.registerPlugin(ScrollTrigger)

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/produk', label: 'Produk' },
  { to: '/kebun', label: 'Kebun' },
  { to: '/edukasi', label: 'Edukasi' },
]

export default function Navbar() {
  const pillRef = useRef(null)
  const location = useLocation()
  const { user, isAdmin, logout } = useAuth()
  const { cartCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const pill = pillRef.current
    if (!pill) return
    const ctx = gsap.context(() => {
      gsap.fromTo(pill, { y: -40, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: 0.15 })
      ScrollTrigger.create({
        start: 'top -40',
        onUpdate: (self) => {
          gsap.to(pill, {
            backgroundColor: self.progress > 0 ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.55)',
            boxShadow: self.progress > 0 ? '0 8px 32px rgba(17,59,36,0.1)' : '0 4px 24px rgba(17,59,36,0.06)',
            duration: 0.3,
          })
        },
      })
    }, pill)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center pt-3 md:pt-5">
      <div
        ref={pillRef}
        className="pointer-events-auto flex max-w-[min(920px,94vw)] items-center gap-1 rounded-full border border-white/40 bg-white/55 px-5 py-2.5 shadow-[0_4px_24px_rgba(17,59,36,0.06)] backdrop-blur-xl"
      >
        <Link to="/" className="mr-2 flex shrink-0 items-center gap-2 rounded-full pr-2" aria-label="BumiKopyor beranda">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14452B] text-white shadow-sm">
            <Leaf className="h-4.5 w-4.5" />
          </span>
          <span className="hidden text-sm font-bold tracking-tight text-[#113B24] sm:inline">BumiKopyor</span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
                  isActive
                    ? 'bg-[#65a30d] text-white shadow-sm'
                    : 'text-gray-600 hover:bg-[#65a30d]/10 hover:text-[#65a30d]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 pl-2">
          <Link
            to="/keranjang"
            className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[#113B24] transition hover:bg-[#65a30d]/10"
            aria-label="Keranjang"
          >
            <ShoppingCart className="h-4.5 w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d89536] px-1 text-[10px] font-bold text-white">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden items-center gap-1.5 rounded-full bg-[#EBF3EE] px-2.5 py-1.5 text-xs font-semibold text-[#14452B] lg:inline-flex"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/masuk"
              className="flex h-9 items-center gap-1.5 rounded-full bg-[#65a30d] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4d7c0f]"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Masuk</span>
            </Link>
          )}

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#113B24] md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            <span className="text-lg leading-none">{menuOpen ? '×' : '☰'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="pointer-events-auto absolute left-3 right-3 top-[4.25rem] rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-xl backdrop-blur md:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-[#EBF3EE] text-[#14452B]' : 'text-gray-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <Link to="/admin" className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#14452B]">
              Dashboard Admin
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
