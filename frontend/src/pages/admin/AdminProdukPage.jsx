import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Archive, Box, Edit3, Package, Plus, Search, TriangleAlert, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import formatCurrency from '../../utils/formatCurrency'
import { apiRequest } from '../../utils/apiClient'

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  stock: '0',
  priceLabel: '',
  unit: '',
  unitDetail: '',
  farmer: '',
  location: '',
  category: '',
  tags: [],
  stockStatus: 'available',
  imageLabel: '',
  image: '',
}

export default function AdminProdukPage() {
  const { isAdmin } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [form, setForm] = useState(null)
  const [editingId, setEditingId] = useState(null)

  const loadProducts = async () => {
    setLoading(true)
    try {
      const result = await apiRequest('/api/products/admin')
      setProducts(result)
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Produk admin gagal dimuat.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    apiRequest('/api/products/admin')
      .then((result) => {
        if (active) {
          setProducts(result)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Produk admin gagal dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [isAdmin])

  const categories = useMemo(
    () => ['Semua', ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  )

  const filteredProducts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory = category === 'Semua' || product.category === category
      const matchesSearch =
        !searchTerm ||
        product.name.toLowerCase().includes(searchTerm) ||
        String(product.id).includes(searchTerm)
      return matchesCategory && matchesSearch
    })
  }, [category, products, query])

  const activeCount = products.filter((product) => product.stockStatus !== 'inactive').length
  const preorderCount = products.filter((product) => product.stockStatus === 'preorder').length
  const lowStockCount = products.filter((product) =>
    product.stockStatus !== 'inactive' && product.stock <= 10,
  ).length

  if (!isAdmin) return <Navigate to="/" replace />

  const saveProduct = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        tags: typeof form.tags === 'string'
          ? form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
          : form.tags,
      }
      await apiRequest(editingId ? `/api/products/${editingId}` : '/api/products', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      setForm(null)
      setEditingId(null)
      await loadProducts()
    } catch (saveError) {
      setError(saveError.message || 'Produk gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (product) => {
    const stockStatus = product.stockStatus === 'inactive' ? 'available' : 'inactive'
    try {
      await apiRequest(`/api/products/${product.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ stockStatus }),
      })
      await loadProducts()
    } catch (updateError) {
      setError(updateError.message || 'Status produk gagal diubah.')
    }
  }

  const deleteProduct = async (product) => {
    if (!window.confirm(`Nonaktifkan produk "${product.name}"?`)) return
    try {
      await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' })
      await loadProducts()
    } catch (deleteError) {
      setError(deleteError.message || 'Produk gagal dinonaktifkan.')
    }
  }

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="KATALOG PRODUK"
        title="Kelola Produk Kopyor"
        description="Tambah varian baru, perbarui harga jual, pantau stok rantai dingin, atau nonaktifkan produk."
        action={
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm({ ...EMPTY_PRODUCT }) }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14543d] px-3 py-2.5 text-[10px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Produk Baru
          </button>
        }
      />

      <section aria-label="Statistik produk" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={Package} value={products.length} label="Total Produk" tone="green" progress={72} />
        <AdminStatCard icon={Box} value={activeCount} label="Aktif Dijual" tone="lime" progress={84} />
        <AdminStatCard icon={TriangleAlert} value={lowStockCount} label="Stok Menipis" badge="10 unit atau kurang" tone="orange" progress={25} />
        <AdminStatCard icon={Archive} value={preorderCount} label="Pre-Order" tone="mint" progress={48} />
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

      {form && (
        <form onSubmit={saveProduct} className="grid gap-3 rounded-xl border border-[#dce9df] bg-white p-4 sm:grid-cols-2">
          <h2 className="text-sm font-bold text-[#264b37] sm:col-span-2">{editingId ? 'Edit Produk' : 'Tambah Produk'}</h2>
          <input required maxLength="150" placeholder="Nama produk" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required type="number" min="0.01" step="1" placeholder="Harga" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required type="number" min="0" step="1" placeholder="Jumlah stok" value={form.stock ?? 0} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <textarea required maxLength="1000" placeholder="Deskripsi" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-lg border p-2 text-xs sm:col-span-2" />
          <input required placeholder="Label harga" value={form.priceLabel} onChange={(event) => setForm({ ...form, priceLabel: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required placeholder="Satuan, contoh /butir" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required placeholder="Detail stok" value={form.unitDetail} onChange={(event) => setForm({ ...form, unitDetail: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required placeholder="Nama petani/penjual" value={form.farmer} onChange={(event) => setForm({ ...form, farmer: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required placeholder="Lokasi" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required placeholder="Kategori" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input placeholder="Tag (pisahkan dengan koma)" value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <select value={form.stockStatus} onChange={(event) => setForm({ ...form, stockStatus: event.target.value })} className="rounded-lg border p-2 text-xs">
            <option value="available">Aktif</option><option value="preorder">Pre-order</option>
          </select>
          <input placeholder="URL/path gambar" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={saving} className="rounded-lg bg-[#14543d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            <button type="button" onClick={() => { setForm(null); setEditingId(null) }} className="rounded-lg border px-4 py-2 text-xs">Batal</button>
          </div>
        </form>
      )}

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
            {categories.map((item) => {
              const count = item === 'Semua' ? products.length : products.filter((product) => product.category === item).length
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
              {loading && <tr><td colSpan="6" className="px-4 py-10 text-center text-xs text-gray-500">Memuat produk...</td></tr>}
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
                    <span className="rounded-full bg-[#edf5ef] px-2 py-1 text-[8px] font-semibold text-[#3d7650]">{product.category}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-[#344a3c]">
                    {formatCurrency(product.price)} <span className="font-normal text-[#89938d]">{product.unit}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="block">{product.stock ?? 0} unit</span>
                    <span className="text-[8px] text-[#89938d]">{product.sold ?? 0} terjual · {product.unitDetail || 'Belum tersedia'}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <AdminBadge>{product.stockStatus === 'preorder' ? 'Pre-Order' : product.stockStatus === 'inactive' ? 'Nonaktif' : 'Aktif'}</AdminBadge>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(product.id)
                          setForm({ ...product, tags: product.tags || [] })
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-[#f1f4f1] px-2 py-1.5 text-[8px] font-semibold text-[#53665a]"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus(product)}
                        className="rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#718078]"
                      >
                        {product.stockStatus === 'inactive' ? 'Aktifkan' : 'Nonaktifkan'}
                      </button>
                      <button type="button" onClick={() => deleteProduct(product)} aria-label={`Nonaktifkan ${product.name}`} className="rounded-md border border-red-100 p-1.5 text-red-600">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-10 text-center text-xs text-[#87918a]">Produk tidak ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#edf1ed] px-3.5 py-2.5 text-[8px] text-[#89938d]">
          Daftar dan perubahan produk disimpan melalui API katalog.
        </div>
      </section>
    </div>
  )
}
