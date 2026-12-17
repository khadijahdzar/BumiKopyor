import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Check, CheckCircle2, Clock3, MapPin, Pencil, Plus, Search, ShieldCheck, Trash2, Trees, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { apiRequest } from '../../utils/apiClient'

const EMPTY_PARTNER_FORM = {
  name: '',
  farm: '',
  location: '',
  address: '',
  phone: '',
  focus: '',
  land: '',
  trees: '',
  latitude: '',
  longitude: '',
  tags: '',
}

export default function AdminMitraPage() {
  const { isAdmin } = useAuth()
  const [partnerApplications, setPartnerApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [partnerForm, setPartnerForm] = useState(null)
  const [editingPartnerId, setEditingPartnerId] = useState(null)

  const loadPartners = useCallback(async () => {
    setLoading(true)
    try {
      setPartnerApplications(await apiRequest('/api/partners/admin'))
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Data mitra gagal dimuat.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    apiRequest('/api/partners/admin')
      .then((result) => {
        if (active) {
          setPartnerApplications(result)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Data mitra gagal dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [isAdmin])

  const filteredApplications = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return partnerApplications.filter((partner) => {
      const matchesStatus = statusFilter === 'Semua' || partner.status === statusFilter
      const matchesSearch =
        !searchTerm ||
        (partner.name || '').toLowerCase().includes(searchTerm) ||
        (partner.farm || '').toLowerCase().includes(searchTerm) ||
        (partner.location || '').toLowerCase().includes(searchTerm)
      return matchesStatus && matchesSearch
    })
  }, [partnerApplications, query, statusFilter])

  const registeredTreeCount = partnerApplications.reduce((total, partner) => {
    const count = String(partner.trees || '').match(/\d+/)
    return total + (count ? Number(count[0]) : 0)
  }, 0)

  if (!isAdmin) return <Navigate to="/" replace />

  const updatePartnerStatus = async (partner, status) => {
    try {
      await apiRequest(`/api/partners/${encodeURIComponent(partner.id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      await loadPartners()
    } catch (updateError) {
      setError(updateError.message || 'Status mitra gagal diperbarui.')
    }
  }

  const openPartnerForm = (partner = null) => {
    setEditingPartnerId(partner?.id || null)
    setPartnerForm(partner ? {
      ...EMPTY_PARTNER_FORM,
      ...partner,
      latitude: partner.latitude ?? '',
      longitude: partner.longitude ?? '',
      tags: (partner.tags || []).join(', '),
    } : { ...EMPTY_PARTNER_FORM })
  }

  const savePartner = async (event) => {
    event.preventDefault()
    const payload = {
      ...partnerForm,
      latitude: partnerForm.latitude === '' ? null : Number(partnerForm.latitude),
      longitude: partnerForm.longitude === '' ? null : Number(partnerForm.longitude),
      tags: partnerForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    }
    try {
      await apiRequest(editingPartnerId
        ? `/api/partners/${encodeURIComponent(editingPartnerId)}`
        : '/api/partners', {
        method: editingPartnerId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      setPartnerForm(null)
      setEditingPartnerId(null)
      await loadPartners()
    } catch (saveError) {
      setError(saveError.message || 'Data mitra gagal disimpan.')
    }
  }

  const deletePartner = async (partner) => {
    if (!window.confirm(`Hapus data mitra ${partner.name}?`)) return
    try {
      await apiRequest(`/api/partners/${encodeURIComponent(partner.id)}`, { method: 'DELETE' })
      await loadPartners()
    } catch (deleteError) {
      setError(deleteError.message || 'Data mitra gagal dihapus.')
    }
  }

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="JARINGAN PETANI"
        title="Verifikasi Mitra"
        description="Tinjau data kebun dan dokumen calon mitra sebelum bergabung dalam rantai pasok BumiKopyor."
        action={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe8df] bg-white px-3 py-2.5 text-[9px] font-semibold text-[#54705d]">
              <ShieldCheck className="h-3.5 w-3.5" /> Verifikasi Manual
            </span>
            <button type="button" onClick={() => openPartnerForm()} className="inline-flex items-center gap-1 rounded-lg bg-[#14543d] px-3 py-2.5 text-[9px] font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Tambah Mitra
            </button>
          </div>
        }
      />

      {partnerForm && (
        <form onSubmit={savePartner} className="grid gap-3 rounded-xl border border-[#dfe8df] bg-white p-4 sm:grid-cols-2">
          <h2 className="text-sm font-bold text-[#264b37] sm:col-span-2">{editingPartnerId ? 'Edit Data Mitra' : 'Tambah Data Mitra'}</h2>
          {[
            ['name', 'Nama mitra'],
            ['farm', 'Nama kebun'],
            ['location', 'Lokasi'],
            ['address', 'Alamat lengkap'],
            ['phone', 'Nomor telepon'],
            ['focus', 'Fokus kebun'],
            ['land', 'Luas lahan'],
            ['trees', 'Jumlah pohon'],
            ['image', 'URL/path gambar'],
            ['latitude', 'Latitude'],
            ['longitude', 'Longitude'],
            ['tags', 'Tag (pisahkan dengan koma)'],
          ].map(([field, label]) => (
            <label key={field} className="text-xs font-medium text-gray-700">
              {label}
              <input
                type={field === 'latitude' || field === 'longitude' ? 'number' : 'text'}
                step={field === 'latitude' || field === 'longitude' ? 'any' : undefined}
                min={field === 'latitude' ? -90 : field === 'longitude' ? -180 : undefined}
                max={field === 'latitude' ? 90 : field === 'longitude' ? 180 : undefined}
                required={field === 'name' || field === 'farm'}
                value={partnerForm[field] ?? ''}
                onChange={(event) => setPartnerForm((current) => ({ ...current, [field]: event.target.value }))}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-gray-200 px-3"
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setPartnerForm(null)} className="rounded-lg border px-3 py-2 text-xs">Batal</button>
            <button type="submit" className="rounded-lg bg-[#14543d] px-3 py-2 text-xs font-semibold text-white">Simpan ke MongoDB</button>
          </div>
        </form>
      )}

      <section aria-label="Statistik mitra" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={ShieldCheck} value={partnerApplications.filter((partner) => partner.status === 'Terverifikasi').length} label="Mitra Terverifikasi" tone="green" progress={82} />
        <AdminStatCard icon={Clock3} value={partnerApplications.filter((partner) => partner.status === 'Menunggu Verifikasi').length} label="Menunggu Verifikasi" tone="orange" progress={32} />
        <AdminStatCard icon={Trees} value={registeredTreeCount} label="Pohon terdaftar" tone="lime" progress={68} />
        <AdminStatCard icon={MapPin} value={new Set(partnerApplications.map((partner) => partner.location).filter(Boolean)).size} label="Lokasi terdaftar" tone="mint" progress={74} />
      </section>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}
      <section className="rounded-xl border border-[#e7ece7] bg-white p-3 shadow-[0_2px_8px_rgba(17,59,36,0.025)] sm:p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-[350px]">
            <span className="sr-only">Cari nama calon mitra atau kebun</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#87938a]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama mitra atau nama kebun..."
              className="w-full rounded-lg border border-[#e6ebe6] bg-[#f7f9f7] py-2.5 pl-9 pr-3 text-[10px] text-[#31483a] outline-none transition placeholder:text-[#9aa39d] focus:border-[#7fa38a] focus:ring-2 focus:ring-[#14452B]/10"
            />
          </label>
          <div className="flex gap-1.5">
            {['Semua', 'Menunggu Verifikasi', 'Terverifikasi', 'Ditolak'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-2 text-[9px] font-semibold transition ${
                  statusFilter === status ? 'bg-[#14543d] text-white' : 'bg-[#f1f4f1] text-[#69776e] hover:bg-[#e8f1e9]'
                }`}
              >
                {status} ({status === 'Semua' ? partnerApplications.length : partnerApplications.filter((partner) => partner.status === status).length})
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h2 className="text-[11px] font-bold text-[#264b37]">Pendaftaran Mitra Baru</h2>
          <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredApplications.length} data mitra di MongoDB</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3e7] px-2.5 py-1.5 text-[8px] font-semibold text-[#a66a36]">
          <Clock3 className="h-3 w-3" /> Perlu ditinjau
        </span>
      </div>

      <section aria-label="Daftar calon mitra" className="grid gap-3 lg:grid-cols-2">
        {loading && <p role="status" className="text-xs text-gray-500">Memuat data mitra...</p>}
        {filteredApplications.map((partner) => (
          <article key={partner.id} className="overflow-hidden rounded-xl border border-[#e7ece7] bg-white shadow-[0_2px_8px_rgba(17,59,36,0.025)]">
            <div className="flex gap-3 p-3.5 sm:p-4">
              <img src={partner.image} alt="" className="h-16 w-16 shrink-0 rounded-lg bg-[#f1f4f1] object-cover sm:h-[76px] sm:w-[76px]" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <h3 className="truncate text-[11px] font-bold text-[#264b37] sm:text-xs">{partner.name}</h3>
                    <p className="mt-0.5 truncate text-[9px] font-medium text-[#718078]">{partner.farm}</p>
                  </div>
                  <AdminBadge>{partner.status}</AdminBadge>
                </div>
                <p className="mt-2 flex items-center gap-1 text-[8px] text-[#77847b]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#9b724b]" /> {partner.location}
                </p>
                <p className="mt-1 text-[8px] text-[#77847b]">
                  {partner.land} <span className="mx-1 text-[#c5ccc6]">·</span> {partner.trees}
                </p>
                <p className="mt-1 text-[8px] text-[#9aa39d]">Mendaftar {partner.registered}</p>
              </div>
            </div>

            <div className="border-t border-[#edf1ed] bg-[#fbfcfb] px-3.5 py-3 sm:px-4">
              <p className="text-[8px] font-bold uppercase tracking-wide text-[#7b867f]">Kelengkapan Dokumen</p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                {(partner.documents || []).map((document) => (
                  <span key={document} className="inline-flex items-center gap-1 text-[8px] text-[#58705f]">
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-[#5b9b66]" /> {document}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[8px] text-[#718078]">
                  {partner.phone || 'Kontak belum diisi'}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openPartnerForm(partner)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#dfe8df] bg-white px-2.5 py-1.5 text-[8px] font-semibold text-[#526c5a]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePartnerStatus(partner, 'Terverifikasi')}
                    disabled={partner.status !== 'Menunggu Verifikasi'}
                    className="inline-flex items-center gap-1 rounded-md bg-[#14543d] px-2.5 py-1.5 text-[8px] font-semibold text-white disabled:opacity-60"
                  >
                    <Check className="h-3 w-3" /> Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePartnerStatus(partner, 'Ditolak')}
                    disabled={partner.status !== 'Menunggu Verifikasi'}
                    className="inline-flex items-center gap-1 rounded-md border border-[#eadedb] bg-white px-2.5 py-1.5 text-[8px] font-semibold text-[#a65f56] disabled:opacity-60"
                  >
                    <X className="h-3 w-3" /> Tolak
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePartner(partner)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#eadedb] bg-white px-2.5 py-1.5 text-[8px] font-semibold text-[#a65f56]"
                  >
                    <Trash2 className="h-3 w-3" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {filteredApplications.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#dfe7df] bg-white px-4 py-10 text-center text-xs text-[#87918a] lg:col-span-2">
            Tidak ada pendaftaran mitra yang cocok.
          </div>
        )}
      </section>

      <p className="text-center text-[8px] text-[#9aa39d]">Status mitra tersimpan di collection MongoDB yang sama dengan profil kebun publik.</p>
    </div>
  )
}
