// frontend/src/pages/admin/AdminEdukasiPage.jsx
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  BookOpen,
  Eye,
  FileText,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'

const API_BASE_URL = 'http://localhost:5263'

function createEmptyForm() {
  return {
    title: '',
    category: '',
    description: '',
    content: '',
    read: '5 menit',
    author: 'Tim BumiKopyor',
    status: 'Draft',
    image: '',
    readers: '0 dibaca',
  }
}

function getReaderCount(value) {
  const match = String(value ?? '').match(/[\d,.]+/)

  if (!match) return 0

  const number = Number(match[0].replace(',', '.'))

  return String(value).toLowerCase().includes('rb')
    ? number * 1000
    : number
}

function formatReaderCount(value) {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    })}rb`
  }

  return new Intl.NumberFormat('id-ID').format(value)
}

export default function AdminEdukasiPage() {
  const { isAdmin, isLoading: isAuthLoading } = useAuth()

  const [educationArticles, setEducationArticles] = useState([])

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori')

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editingArticleId, setEditingArticleId] = useState(null)
  const [formData, setFormData] = useState(createEmptyForm)
  const [formError, setFormError] = useState('')

  const [previewArticle, setPreviewArticle] = useState(null)

  // Mengambil semua artikel, termasuk Draft.
  const loadArticles = useCallback(async () => {
    if (!isAdmin) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/education/admin`,
        {
          method: 'GET',
          credentials: 'include',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Gagal mengambil artikel edukasi dari backend.'
        )
      }

      setEducationArticles(Array.isArray(data) ? data : [])
    } catch (error) {
      setError(error.message || 'Terjadi kesalahan saat mengambil artikel.')
    } finally {
      setIsLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    loadArticles()
  }, [loadArticles])

  const categories = [
    'Semua Kategori',
    ...new Set(
      educationArticles.map((article) => article.category)
    ),
  ]

  const filteredArticles = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return educationArticles.filter((article) => {
      const matchesStatus =
        statusFilter === 'Semua' ||
        article.status === statusFilter

      const matchesCategory =
        categoryFilter === 'Semua Kategori' ||
        article.category === categoryFilter

      const matchesSearch =
        !searchTerm ||
        article.title.toLowerCase().includes(searchTerm) ||
        article.category.toLowerCase().includes(searchTerm) ||
        article.description.toLowerCase().includes(searchTerm)

      return matchesStatus && matchesCategory && matchesSearch
    })
  }, [
    educationArticles,
    categoryFilter,
    query,
    statusFilter,
  ])

  const publishedArticles = educationArticles.filter(
    (article) => article.status === 'Terbit'
  )

  const totalReaders = publishedArticles.reduce(
    (total, article) => total + getReaderCount(article.readers),
    0
  )

  const draftCount = educationArticles.filter(
    (article) => article.status === 'Draft'
  ).length

  // Membuka formulir tambah artikel.
  function openCreateModal() {
    setEditingArticleId(null)
    setFormData(createEmptyForm())
    setFormError('')
    setIsModalOpen(true)
  }

  // Membuka formulir edit artikel.
  function openEditModal(article) {
    setEditingArticleId(article.id)

    setFormData({
      title: article.title ?? '',
      category: article.category ?? article.tag ?? '',
      description: article.description ?? article.excerpt ?? '',
      content: article.content ?? '',
      read: article.read ?? '5 menit',
      author: article.author ?? 'Tim BumiKopyor',
      status: article.status ?? 'Draft',
      image: article.image ?? '',
      readers: article.readers ?? '0 dibaca',
    })

    setFormError('')
    setIsModalOpen(true)
  }

  function closeModal() {
    if (isSaving) return

    setIsModalOpen(false)
    setEditingArticleId(null)
    setFormData(createEmptyForm())
    setFormError('')
  }

  // Menyimpan data formulir.
  function handleFormChange(event) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  // POST untuk artikel baru, PUT untuk artikel yang diedit.
  async function handleSubmit(event) {
    event.preventDefault()

    setIsSaving(true)
    setFormError('')

    const requestBody = {
      title: formData.title.trim(),
      category: formData.category.trim(),
      tag: formData.category.trim(),
      description: formData.description.trim(),
      excerpt: formData.description.trim(),
      content: formData.content.trim(),
      read: formData.read.trim() || '5 menit',
      readers: formData.readers || '0 dibaca',
      author: formData.author.trim() || 'Tim BumiKopyor',
      status: formData.status,
      image: formData.image.trim(),
    }

    const isEditing = editingArticleId !== null

    const url = isEditing
      ? `${API_BASE_URL}/api/education/${editingArticleId}`
      : `${API_BASE_URL}/api/education`

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(requestBody),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message ||
          'Gagal menyimpan artikel. Periksa kembali data yang dimasukkan.'
        )
      }

      setIsModalOpen(false)
      setEditingArticleId(null)
      setFormData(createEmptyForm())

      await loadArticles()
    } catch (error) {
      setFormError(error.message || 'Terjadi kesalahan saat menyimpan artikel.')
    } finally {
      setIsSaving(false)
    }
  }

  // Menghapus artikel dari backend.
  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus artikel ini?'
    )

    if (!confirmed) return

    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/education/${id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Gagal menghapus artikel.'
        )
      }

      await loadArticles()
    } catch (error) {
      setError(error.message || 'Terjadi kesalahan saat menghapus artikel.')
    }
  }

  // Mengubah status Terbit menjadi Draft, atau sebaliknya.
  async function handleStatusChange(article) {
    const nextStatus = article.status === 'Terbit'
      ? 'Draft'
      : 'Terbit'

    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/education/${article.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.message || 'Gagal mengubah status artikel.'
        )
      }

      await loadArticles()
    } catch (error) {
      setError(error.message || 'Terjadi kesalahan saat mengubah status.')
    }
  }

  if (isAuthLoading) {
    return (
      <div className="py-12 text-center text-sm text-gray-500">
        Memeriksa sesi administrator...
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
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
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14543d] px-3 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0f4330]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Konten
          </button>
        }
      />

      <section
        aria-label="Statistik artikel"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        <AdminStatCard
          icon={FileText}
          value={educationArticles.length}
          label="Total Artikel"
          tone="green"
          progress={72}
        />

        <AdminStatCard
          icon={BookOpen}
          value={publishedArticles.length}
          label="Artikel Terbit"
          tone="lime"
          progress={84}
        />

        <AdminStatCard
          icon={PenLine}
          value={draftCount}
          label="Draft Artikel"
          tone="orange"
          progress={36}
        />

        <AdminStatCard
          icon={Eye}
          value={formatReaderCount(totalReaders)}
          label="Pembaca artikel terbit"
          tone="mint"
          progress={68}
        />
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
              const count = status === 'Semua'
                ? educationArticles.length
                : educationArticles.filter(
                    (article) => article.status === status
                  ).length

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[9px] font-semibold transition ${
                    statusFilter === status
                      ? 'bg-[#14543d] text-white'
                      : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                  }`}
                >
                  {status}

                  <span
                    className={
                      statusFilter === status
                        ? 'text-white/75'
                        : 'text-[#98a29a]'
                    }
                  >
                    ({count})
                  </span>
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
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h2 className="text-[11px] font-bold text-[#264b37]">
            Koleksi Konten Edukasi
          </h2>

          <p className="mt-0.5 text-[8px] text-[#87918a]">
            {filteredArticles.length} artikel ditampilkan
          </p>
        </div>

        <span className="inline-flex items-center gap-1 text-[8px] font-semibold text-[#87918a]">
          <Sparkles className="h-3 w-3 text-[#b9854d]" />
          Urutkan: Terbaru
        </span>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
          {error}

          <button
            type="button"
            onClick={loadArticles}
            className="ml-2 font-bold underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-[#e7ece7] bg-white px-4 py-12 text-center text-xs text-[#87918a]">
          Mengambil artikel dari backend...
        </div>
      ) : (
        <section
          aria-label="Daftar artikel edukasi"
          className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]"
            >
              <div className="relative h-36 overflow-hidden bg-[#eff3ef] sm:h-40">
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#87918a]">
                    Tidak ada gambar
                  </div>
                )}

                <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[8px] font-semibold text-[#3f6b4c] shadow-sm">
                  {article.category}
                </span>

                <div className="absolute right-2.5 top-2.5">
                  <AdminBadge>{article.status}</AdminBadge>
                </div>
              </div>

              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2 text-[8px] text-[#89938d]">
                  <span>{article.author}</span>
                  <span>{article.date}</span>
                </div>

                <h3 className="mt-2 line-clamp-2 min-h-9 text-[11px] font-bold leading-snug text-[#264b37]">
                  {article.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 min-h-8 text-[9px] leading-relaxed text-[#7b867f]">
                  {article.description}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-[#edf1ed] pt-2.5">
                  <span className="inline-flex items-center gap-1 text-[8px] text-[#7c8980]">
                    <Eye className="h-3 w-3" />
                    {article.readers}
                  </span>

                  <div className="flex flex-wrap justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewArticle(article)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#617066] transition hover:bg-[#f5f8f5]"
                    >
                      <Eye className="h-3 w-3" />
                      Pratinjau
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(article)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#edf5ef] px-2 py-1.5 text-[8px] font-semibold text-[#3d7650] transition hover:bg-[#dcece0]"
                    >
                      <PenLine className="h-3 w-3" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(article)}
                      className="rounded-md border border-[#e5eae5] px-2 py-1.5 text-[8px] font-semibold text-[#617066] transition hover:bg-[#f5f8f5]"
                    >
                      {article.status === 'Terbit'
                        ? 'Jadikan Draft'
                        : 'Terbitkan'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(article.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-1.5 text-[8px] font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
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
      )}

      {/* FORM TAMBAH DAN EDIT ARTIKEL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#edf1ed] px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#264b37]">
                  {editingArticleId !== null
                    ? 'Edit Artikel'
                    : 'Tambah Artikel'}
                </h2>

                <p className="mt-1 text-[10px] text-[#87918a]">
                  Isi informasi artikel edukasi di bawah ini.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSaving}
                className="rounded-lg p-2 text-[#87918a] transition hover:bg-[#f1f4f1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 p-5">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                  Judul Artikel
                </label>

                <input
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                  minLength={3}
                  maxLength={120}
                  placeholder="Masukkan judul artikel"
                  className="w-full rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                    Kategori
                  </label>

                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    required
                    maxLength={60}
                    placeholder="Contoh: Budidaya"
                    className="w-full rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                    Estimasi Waktu Baca
                  </label>

                  <input
                    name="read"
                    value={formData.read}
                    onChange={handleFormChange}
                    placeholder="Contoh: 5 menit"
                    className="w-full rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                  Deskripsi Singkat
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  required
                  minLength={5}
                  maxLength={300}
                  rows={2}
                  placeholder="Ringkasan singkat artikel"
                  className="w-full resize-y rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                  Isi Artikel
                </label>

                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleFormChange}
                  required
                  minLength={10}
                  rows={9}
                  placeholder="Tulis isi artikel di sini. Pisahkan paragraf dengan baris kosong."
                  className="w-full resize-y rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs leading-relaxed outline-none focus:border-[#7fa38a]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                    Penulis
                  </label>

                  <input
                    name="author"
                    value={formData.author}
                    onChange={handleFormChange}
                    maxLength={100}
                    className="w-full rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                    Status Artikel
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-[#e3e9e3] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Terbit">Terbit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-[#56665b]">
                  Path Gambar
                </label>

                <input
                  name="image"
                  value={formData.image}
                  onChange={handleFormChange}
                  placeholder="/assets/nama-gambar.jpeg"
                  className="w-full rounded-lg border border-[#e3e9e3] px-3 py-2.5 text-xs outline-none focus:border-[#7fa38a]"
                />

                <p className="mt-1 text-[9px] text-[#87918a]">
                  Masukkan path gambar yang sudah tersedia di folder public frontend.
                  Upload file gambar belum termasuk dalam fitur ini.
                </p>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[10px] text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#edf1ed] pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="rounded-lg border border-[#e3e9e3] px-4 py-2.5 text-[10px] font-semibold text-[#617066] hover:bg-[#f5f8f5]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-[#14543d] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#0f4330] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving
                    ? 'Menyimpan...'
                    : editingArticleId !== null
                      ? 'Simpan Perubahan'
                      : 'Buat Artikel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU */}
      {previewArticle && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#edf1ed] px-5 py-4">
              <h2 className="text-sm font-bold text-[#264b37]">
                Pratinjau Artikel
              </h2>

              <button
                type="button"
                onClick={() => setPreviewArticle(null)}
                className="rounded-lg p-2 text-[#87918a] hover:bg-[#f1f4f1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {previewArticle.image && (
                <img
                  src={previewArticle.image}
                  alt={previewArticle.title}
                  className="mb-5 max-h-64 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex items-center gap-2 text-[10px] text-[#87918a]">
                <span>{previewArticle.category}</span>
                <span>·</span>
                <span>{previewArticle.read}</span>
                <span>·</span>
                <span>{previewArticle.status}</span>
              </div>

              <h2 className="mt-3 text-xl font-bold text-[#113B24]">
                {previewArticle.title}
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                {previewArticle.description}
              </p>

              <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                {previewArticle.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
