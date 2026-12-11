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

  const handleAddToCart = (product, quantity = 1) => {
    if (product?.id != null) addToCart(product, quantity)
  }

  return (
    <div className="min-h-screen bg-[#F7F9F6] text-[#111827]">
      <Navbar />
      <main className={pathname === '/' ? '' : 'pt-14 md:pt-24'}>
        <Outlet context={{ cartCount, handleAddToCart }} />
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  )
}
