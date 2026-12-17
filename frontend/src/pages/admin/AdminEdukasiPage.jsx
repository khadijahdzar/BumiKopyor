import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BookOpen, Eye, FileText, PenLine, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { apiRequest } from '../../utils/apiClient'

const EMPTY_ARTICLE = {
  title: '',
  category: '',
  description: '',
  content: '',
  tag: '',
  read: '5 menit',
  excerpt: '',
  readers: '0 dibaca',
  author: '',
  status: 'Draft',
  image: '',
}

function getReaderCount(value) {
  const match = value.match(/[\d,.]+/)
  if (!match) return 0
  const number = Number(match[0].replace(',', '.'))
  return value.toLowerCase().includes('rb') ? number * 1000 : number
}

function formatReaderCount(value) {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}rb`
  }
  return new Intl.NumberFormat('id-ID').format(value)
}

export default function AdminEdukasiPage() {
  const { isAdmin } = useAuth()
  const [educationArticles, setEducationArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori')

  const loadArticles = async () => {
    setLoading(true)
    try {
      setEducationArticles(await apiRequest('/api/education/admin'))
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Artikel gagal dimuat dari server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    apiRequest('/api/education/admin')
      .then((result) => {
        if (active) {
          setEducationArticles(result)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Artikel gagal dimuat dari server.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [isAdmin])

  const categories = ['Semua Kategori', ...new Set(educationArticles.map((article) => article.category))]
  const filteredArticles = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return educationArticles.filter((article) => {
      const matchesStatus = statusFilter === 'Semua' || article.status === statusFilter
      const matchesCategory = categoryFilter === 'Semua Kategori' || article.category === categoryFilter
      const matchesSearch =
        !searchTerm ||
        article.title.toLowerCase().includes(searchTerm) ||
        article.category.toLowerCase().includes(searchTerm) ||
        article.description.toLowerCase().includes(searchTerm)
      return matchesStatus && matchesCategory && matchesSearch
    })
  }, [categoryFilter, educationArticles, query, statusFilter])

  const publishedArticles = educationArticles.filter((article) => article.status === 'Terbit')
  const totalReaders = publishedArticles.reduce((total, article) => total + getReaderCount(article.readers), 0)
  const draftCount = educationArticles.filter((article) => article.status === 'Draft').length

  if (!isAdmin) return <Navigate to="/" replace />

  const saveArticle = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await apiRequest(editingId ? `/api/education/${editingId}` : '/api/education', {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify({
          ...form,
          excerpt: form.excerpt || form.description,
          tag: form.tag || form.category,
        }),
      })
      setForm(null)
      setEditingId(null)
      await loadArticles()
    } catch (saveError) {
      setError(saveError.message || 'Artikel gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const changeStatus = async (article) => {
    try {
      await apiRequest(`/api/education/${article.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: article.status === 'Terbit' ? 'Draft' : 'Terbit' }),
      })
      await loadArticles()
    } catch (updateError) {
      setError(updateError.message || 'Status artikel gagal diubah.')
    }
  }

  const deleteArticle = async (article) => {
    if (!window.confirm(`Hapus artikel "${article.title}" dari MongoDB?`)) return
    try {
      await apiRequest(`/api/education/${article.id}`, { method: 'DELETE' })
      await loadArticles()
    } catch (deleteError) {
      setError(deleteError.message || 'Artikel gagal dihapus.')
    }
  }

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="PUSAT EDUKASI"
        title="Update Edukasi"
        description="Kelola artikel, tips budidaya, dan informasi seputar kelapa kopyor untuk komunitas."
        action={
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm({ ...EMPTY_ARTICLE }) }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14543d] px-3 py-2.5 text-[10px] font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Konten
          </button>
        }
      />

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

      {form && (
        <form onSubmit={saveArticle} className="grid gap-3 rounded-xl border border-[#dce9df] bg-white p-4 sm:grid-cols-2">
          <h2 className="text-sm font-bold text-[#264b37] sm:col-span-2">{editingId ? 'Edit Artikel' : 'Tambah Artikel'}</h2>
          <input required minLength="3" maxLength="120" placeholder="Judul" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required minLength="2" maxLength="60" placeholder="Kategori" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input required minLength="5" maxLength="300" placeholder="Deskripsi" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-lg border p-2 text-xs sm:col-span-2" />
          <textarea required minLength="10" maxLength="20000" rows="8" placeholder="Konten artikel" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} className="rounded-lg border p-2 text-xs sm:col-span-2" />
          <input placeholder="Tag" value={form.tag} onChange={(event) => setForm({ ...form, tag: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input placeholder="Durasi baca" value={form.read} onChange={(event) => setForm({ ...form, read: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input placeholder="Penulis" value={form.author} onChange={(event) => setForm({ ...form, author: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <input placeholder="URL/path gambar" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="rounded-lg border p-2 text-xs" />
          <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="rounded-lg border p-2 text-xs">
            <option>Draft</option><option>Terbit</option>
          </select>
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={saving} className="rounded-lg bg-[#14543d] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            <button type="button" onClick={() => { setForm(null); setEditingId(null) }} className="rounded-lg border px-4 py-2 text-xs">Batal</button>
          </div>
        </form>
      )}

      <section aria-label="Statistik artikel" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={FileText} value={educationArticles.length} label="Artikel di database" tone="green" progress={72} />
        <AdminStatCard icon={BookOpen} value={publishedArticles.length} label="Artikel Terbit" tone="lime" progress={84} />
        <AdminStatCard icon={PenLine} value={draftCount} label="Draft Artikel" tone="orange" progress={36} />
        <AdminStatCard icon={Eye} value={formatReaderCount(totalReaders)} label="Pembaca artikel terbit" tone="mint" progress={68} />
      </section>

      <section className="rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-[350px]">
            <span className="sr-only">Cari artikel edukasi</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#87938a]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul artikel atau kata kunci..."
              className="w-full rounded-lg border border-[#e6ebe6] bg-[#f7f9f7] py-2.5 pl-9 pr-3 text-[10px] text-[#31483a] outline-none transition placeholder:text-[#9aa39d] focus:border-[#7fa38a] focus:ring-2 focus:ring-[#14452B]/10"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['Semua', 'Terbit', 'Draft'].map((status) => {
              const count = status === 'Semua' ? educationArticles.length : educationArticles.filter((article) => article.status === status).length
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[9px] font-semibold transition ${
                    statusFilter === status ? 'bg-[#14543d] text-white' : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                  }`}
                >
                  {status} <span className={statusFilter === status ? 'text-white/75' : 'text-[#98a29a'}>({count})</span>
                </button>
              )
            })}
            <label className="relative">
              <span className="sr-only">Filter kategori artikel</span>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-full min-h-[32px] max-w-[165px] rounded-full border border-[#e7ece7] bg-white px-3 py-2 text-[9px] font-semibold text-[#56665b] outline-none focus:border-[#7fa38a]"
              >
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h2 className="text-[11px] font-bold text-[#264b37]">Koleksi Konten Edukasi</h2>
          <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredArticles.length} artikel ditampilkan</p>
        </div>
        <span className="inline-flex items-center gap-1 text-[8px] font-semibold text-[#87918a]">
          <Sparkles className="h-3 w-3 text-[#b9854d]" /> Urutkan: Terbaru
        </span>
      </div>

      <section aria-label="Daftar artikel edukasi" className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {loading && <p role="status" className="text-xs text-gray-500">Memuat artikel...</p>}
        {filteredArticles.map((article) => (
          <article key={article.id} className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
            <div className="relative h-36 overflow-hidden bg-[#eff3ef] sm:h-40">
              <img src={article.image} alt="" className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]" />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[8px] font-semibold text-[#3f6b4c] shadow-sm">
                {article.category}
              </span>
              <div className="absolute right-2.5 top-2.5"><AdminBadge>{article.status}</AdminBadge></div>
            </div>
            <div className="p-3.5">
              <div className="flex items-center justify-between gap-2 text-[8px] text-[#89938d]">
                <span>{article.author}</span>
                <span>{article.date}</span>
              </div>
              <h3 className="mt-2 line-clamp-2 min-h-9 text-[11px] font-bold leading-snug text-[#264b37]">{article.title}</h3>
              <p className="mt-1.5 line-clamp-2 min-h-8 text-[9px] leading-relaxed text-[#7b867f]">{article.description}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[#edf1ed] pt-2.5">
                <span className="inline-flex items-center gap-1 text-[8px] text-[#7c8980]"><Eye className="h-3 w-3" /> {article.readers}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled
                    title="Pratinjau artikel belum tersedia"
                    className="rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#617066] opacity-70"
                  >
                    Pratinjau
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingId(article.id); setForm({ ...EMPTY_ARTICLE, ...article }) }}
                    className="inline-flex items-center gap-1 rounded-md bg-[#edf5ef] px-2 py-1.5 text-[8px] font-semibold text-[#3d7650]"
                  >
                    <PenLine className="h-3 w-3" /> Edit
                  </button>
                  <button type="button" onClick={() => changeStatus(article)} className="rounded-md border px-2 py-1.5 text-[8px] font-semibold">
                    {article.status === 'Terbit' ? 'Jadikan Draft' : 'Terbitkan'}
                  </button>
                  <button type="button" onClick={() => deleteArticle(article)} aria-label={`Hapus ${article.title}`} className="rounded-md border border-red-100 p-1.5 text-red-600">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {filteredArticles.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#dfe7df] bg-white px-4 py-10 text-center text-xs text-[#87918a] md:col-span-2 xl:col-span-3">
            Artikel tidak ditemukan.
          </div>
        )}
      </section>

      <p className="text-center text-[8px] text-[#9aa39d]">Artikel dan status publikasi tersimpan di CMS MongoDB.</p>
    </div>
  )
}
