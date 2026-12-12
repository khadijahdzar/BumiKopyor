// frontend/src/pages/admin/AdminProdukPage.jsx
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Archive, Box, Edit3, Package, Plus, Search, TriangleAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { products } from '../../data/products'
import formatCurrency from '../../utils/formatCurrency'

const CATEGORIES = ['Semua', 'Kelapa Segar', 'Daging Beku', 'Olahan & VCO', 'Horeca B2B']

function getCategory(product) {
  if (product.category === 'Kelapa Kopyor Segar') return 'Kelapa Segar'
  if (product.name.toLowerCase().includes('daging')) return 'Daging Beku'
  if (product.name.toLowerCase().includes('vco') || product.category === 'Olahan Dingin') return 'Olahan & VCO'
  return 'Horeca B2B'
}

export default function AdminProdukPage() {
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')

  const filteredProducts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory = category === 'Semua' || getCategory(product) === category
      const matchesSearch =
        !searchTerm ||
        product.name.toLowerCase().includes(searchTerm) ||
        String(product.id).includes(searchTerm)
      return matchesCategory && matchesSearch
    })
  }, [category, query])

  const activeCount = products.filter((product) => product.stockStatus === 'available').length
  const preorderCount = products.filter((product) => product.stockStatus === 'preorder').length

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="KATALOG PRODUK"
        title="Kelola Produk Kopyor"
        description="Tambah varian baru, perbarui harga jual, pantau stok rantai dingin, atau nonaktifkan produk."
        action={
          <button
            type="button"
            disabled
            title="Integrasi produk belum tersedia"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14543d] px-3 py-2.5 text-[10px] font-bold text-white opacity-70"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Produk Baru
          </button>
        }
      />

      {/* BACKEND TODO:
          Fetch paginated product inventory and live statistics; validate price and stock changes on the server.
      */}
      <section aria-label="Statistik produk" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={Package} value={products.length} label="Total Produk" tone="green" progress={72} />
        <AdminStatCard icon={Box} value={activeCount} label="Aktif Dijual" tone="lime" progress={84} />
        <AdminStatCard icon={TriangleAlert} value="—" label="Stok Menipis" badge="Data stok belum tersedia" tone="orange" progress={25} />
        <AdminStatCard icon={Archive} value={preorderCount} label="Pre-Order" tone="mint" progress={48} />
      </section>

      <section className="rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-[350px]">
            <span className="sr-only">Cari nama produk atau SKU</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#87938a]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama produk atau SKU..."
              className="w-full rounded-lg border border-[#e6ebe6] bg-[#f7f9f7] py-2.5 pl-9 pr-3 text-[10px] text-[#31483a] outline-none transition placeholder:text-[#9aa39d] focus:border-[#7fa38a] focus:ring-2 focus:ring-[#14452B]/10"
            />
          </label>
          <div className="scrollbar-none flex gap-1.5 overflow-x-auto">
            {CATEGORIES.map((item) => {
              const count = item === 'Semua' ? products.length : products.filter((product) => getCategory(product) === item).length
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-2 text-[9px] font-semibold transition ${
                    category === item ? 'bg-[#14543d] text-white' : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                  }`}
                >
                  {item} <span className={category === item ? 'text-white/75' : 'text-[#98a29a'}>({count})</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
        <div className="flex items-center justify-between border-b border-[#edf1ed] px-3.5 py-3 sm:px-4">
          <h2 className="text-[11px] font-bold text-[#264b37]">Daftar Produk</h2>
          <span className="text-[9px] text-[#87918a]">{filteredProducts.length} produk ditampilkan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[790px] text-left">
            <thead className="bg-[#fafcfa] text-[8px] font-semibold text-[#77847b] sm:text-[9px]">
              <tr>
                <th className="px-3.5 py-2.5">Produk</th>
                <th className="px-3 py-2.5">Kategori</th>
                <th className="px-3 py-2.5">Harga</th>
                <th className="px-3 py-2.5">Stok Tersedia</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3.5 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff2ef]">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="text-[9px] text-[#59675e] transition hover:bg-[#fbfcfb]">
                  <td className="px-3.5 py-2.5">
                    <div className="flex min-w-[200px] items-center gap-2.5">
                      <img src={product.image} alt="" className="h-9 w-9 shrink-0 rounded-lg bg-[#f3f5f2] object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-bold text-[#294936]">{product.name}</p>
                        <p className="mt-0.5 text-[8px] text-[#89938d]">ID {product.id} · SKU belum tersedia</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full bg-[#edf5ef] px-2 py-1 text-[8px] font-semibold text-[#3d7650]">{getCategory(product)}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[#344a3c]">
                    {formatCurrency(product.price)} <span className="font-normal text-[#89938d]">{product.unit}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">{product.unitDetail || 'Belum tersedia'}</td>
                  <td className="px-3 py-2.5">
                    <AdminBadge>{product.stockStatus === 'preorder' ? 'Pre-Order' : 'Aktif'}</AdminBadge>
                  </td>
                  <td className="px-3.5 py-2.5">
                    {/* BACKEND TODO:
                        Connect create, edit, delete, activate/deactivate, and image upload actions to authorized product endpoints and storage.
                    */}
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        disabled
                        title="Pengeditan belum terhubung ke backend"
                        className="inline-flex items-center gap-1 rounded-md bg-[#f1f4f1] px-2 py-1.5 text-[8px] font-semibold text-[#53665a] opacity-70"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled
                        title="Perubahan status belum terhubung ke backend"
                        className="rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#718078] opacity-70"
                      >
                        Ubah Status
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-xs text-[#87918a]">Produk tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf1ed] px-3.5 py-2.5 text-[8px] text-[#89938d]">
          Data katalog menggunakan produk lokal saat ini. Integrasikan inventaris dan SKU dari backend untuk mengaktifkan perubahan.
        </div>
      </section>
    </div>
  )
}
