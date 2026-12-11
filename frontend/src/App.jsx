import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import KebunPage from './pages/KebunPage'
import EdukasiPage from './pages/EdukasiPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminLoginPage from './pages/AdminLoginPage'
import RequireAdmin from './components/RequireAdmin'
import AdminLayout from './components/AdminLayout'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import ProductDetailPage from './pages/ProductDetailPage'
import EdukasiDetailPage from './pages/EdukasiDetailPage'

// Halaman Admin Baru
import AdminProdukPage from './pages/admin/AdminProdukPage'
import AdminMitraPage from './pages/admin/AdminMitraPage'
import AdminPesananPage from './pages/admin/AdminPesananPage'
import AdminEdukasiPage from './pages/admin/AdminEdukasiPage'

import './App.css'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/produk" element={<CatalogPage />} />
              <Route path="/katalog" element={<CatalogPage />} />
              <Route path="/produk/:id" element={<ProductDetailPage />} />
              <Route path="/kebun" element={<KebunPage />} />
              <Route path="/edukasi" element={<EdukasiPage />} />
              <Route path="/edukasi/:id" element={<EdukasiDetailPage />} />
              <Route path="/masuk" element={<LoginPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/daftar" element={<RegisterPage />} />
              <Route path="/admin/masuk" element={<AdminLoginPage />} />
              <Route element={<RequireAdmin />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/admin/produk" element={<AdminProdukPage />} />
                  <Route path="/admin/mitra" element={<AdminMitraPage />} />
                  <Route path="/admin/pesanan" element={<AdminPesananPage />} />
                  <Route path="/admin/edukasi" element={<AdminEdukasiPage />} />
                </Route>
              </Route>
              <Route path="/keranjang" element={<CartPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
