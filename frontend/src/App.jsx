// BumiKopyor/frontend/src/App.jsx
import { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Layout from './components/Layout'
import RequireAdmin from './components/RequireAdmin'
import AdminLayout from './components/AdminLayout'
import NotFoundPage from './pages/NotFoundPage'

import './App.css'

const HomePage = lazy(() => import('./pages/HomePage'))
const CatalogPage = lazy(() => import('./pages/CatalogPage'))
const KebunPage = lazy(() => import('./pages/KebunPage'))
const EdukasiPage = lazy(() => import('./pages/EdukasiPage'))
const EdukasiDetailPage = lazy(() => import('./pages/EdukasiDetailPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const AdminProdukPage = lazy(() => import('./pages/admin/AdminProdukPage'))
const AdminMitraPage = lazy(() => import('./pages/admin/AdminMitraPage'))
const AdminPesananPage = lazy(() => import('./pages/admin/AdminPesananPage'))
const AdminEdukasiPage = lazy(() => import('./pages/admin/AdminEdukasiPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const PaymentResultPage = lazy(() => import('./pages/PaymentResultPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))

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
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profil" element={<ProfilePage />} />
              <Route path="/syarat-ketentuan" element={<LegalPage />} />
              <Route path="/kebijakan-privasi" element={<LegalPage />} />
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
              <Route path="/pembayaran/hasil" element={<PaymentResultPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
