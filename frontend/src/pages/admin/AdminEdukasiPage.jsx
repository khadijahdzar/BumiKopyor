// frontend/src/pages/admin/AdminEdukasiPage.jsx
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BookOpen, Eye, FileText, PenLine, Plus, Search, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { educationArticles } from '../../data/adminData'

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
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori')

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
  }, [categoryFilter, query, statusFilter])

  const publishedArticles = educationArticles.filter((article) => article.status === 'Terbit')
  const totalReaders = publishedArticles.reduce((total, article) => total + getReaderCount(article.readers), 0)
  const draftCount = educationArticles.filter((article) => article.status === 'Draft').length

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="PUSAT EDUKASI"
        title="Update Edukasi"
        description="Kelola artikel, tips budidaya, dan informasi seputar kelapa kopyor untuk komunitas."
        action={
          <button
            type="button"
            disabled
            title="Pembuatan konten belum terhubung ke backend"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14543d] px-3 py-2.5 text-[10px] font-bold text-white opacity-70"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Konten
          </button>
        }
      />

      <section aria-label="Statistik artikel" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={FileText} value={educationArticles.length} label="Artikel pada data contoh" tone="green" progress={72} />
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
          <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredArticles.length} artikel ditampilkan · data tampilan contoh</p>
        </div>
        <span className="inline-flex items-center gap-1 text-[8px] font-semibold text-[#87918a]">
          <Sparkles className="h-3 w-3 text-[#b9854d]" /> Urutkan: Terbaru
        </span>
      </div>

      {/* BACKEND TODO:
          Fetch CMS content, publication state, and reader analytics with loading and error states.
      */}
      <section aria-label="Daftar artikel edukasi" className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
                  {/* BACKEND TODO:
                      Connect preview, draft, publish, edit, delete, and thumbnail upload actions to the CMS and media storage.
                  */}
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
                    disabled
                    title="Pengeditan konten belum terhubung ke backend"
                    className="inline-flex items-center gap-1 rounded-md bg-[#edf5ef] px-2 py-1.5 text-[8px] font-semibold text-[#3d7650] opacity-70"
                  >
                    <PenLine className="h-3 w-3" /> Edit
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

      <p className="text-center text-[8px] text-[#9aa39d]">
        Artikel ditampilkan sebagai data contoh dari konten lokal. Publikasi dan pengeditan memerlukan integrasi CMS/backend.
      </p>
    </div>
  )
}
