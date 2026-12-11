import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import BottomTabBar from './BottomTabBar'
import Footer from './Footer'
import { useLenis } from '../hooks/useLenis'
import { useCart } from '../context/CartContext'

export default function Layout() {
  useLenis()
  const { pathname } = useLocation()
  const { cartCount, addToCart } = useCart()
  const isAdminRoute = pathname.startsWith('/admin')

  const handleAddToCart = (product, quantity = 1) => {
    if (product?.id != null) addToCart(product, quantity)
  }

  return (
    <div className="min-h-screen bg-[#F7F9F6] text-[#111827]">
      {!isAdminRoute && <Navbar />}
      <main className={isAdminRoute || pathname === '/' ? '' : 'pt-14 md:pt-24'}>
        <Suspense fallback={<div role="status" className="mx-auto max-w-7xl px-5 py-10 text-sm text-gray-500">Memuat halaman...</div>}>
          <Outlet context={{ cartCount, handleAddToCart }} />
        </Suspense>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <BottomTabBar />}
    </div>
  )
}
