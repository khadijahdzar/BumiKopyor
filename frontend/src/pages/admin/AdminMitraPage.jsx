// frontend/src/pages/admin/AdminMitraPage.jsx
import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Check, CheckCircle2, Clock3, MapPin, Search, ShieldCheck, Trees, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminBadge from '../../components/AdminBadge'
import AdminPageHeading from '../../components/AdminPageHeading'
import AdminStatCard from '../../components/AdminStatCard'
import { partnerApplications } from '../../data/adminData'

export default function AdminMitraPage() {
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')

  const filteredApplications = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return partnerApplications.filter((partner) => {
      const matchesStatus = statusFilter === 'Semua' || partner.status === statusFilter
      const matchesSearch =
        !searchTerm ||
        partner.name.toLowerCase().includes(searchTerm) ||
        partner.farm.toLowerCase().includes(searchTerm) ||
        partner.location.toLowerCase().includes(searchTerm)
      return matchesStatus && matchesSearch
    })
  }, [query, statusFilter])

  const registeredTreeCount = partnerApplications.reduce((total, partner) => {
    const count = partner.trees.match(/\d+/)
    return total + (count ? Number(count[0]) : 0)
  }, 0)

  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <div className="space-y-3.5">
      <AdminPageHeading
        eyebrow="JARINGAN PETANI"
        title="Verifikasi Mitra"
        description="Tinjau data kebun dan dokumen calon mitra sebelum bergabung dalam rantai pasok BumiKopyor."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe8df] bg-white px-3 py-2.5 text-[9px] font-semibold text-[#54705d]">
            <ShieldCheck className="h-3.5 w-3.5" /> Verifikasi Manual
          </span>
        }
      />

      <section aria-label="Statistik mitra" className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AdminStatCard icon={ShieldCheck} value="48" label="Mitra Terverifikasi" badge="Angka contoh" tone="green" progress={82} />
        <AdminStatCard icon={Clock3} value={partnerApplications.length} label="Menunggu Verifikasi" tone="orange" progress={32} />
        <AdminStatCard icon={Trees} value={registeredTreeCount} label="Pohon di Pengajuan Contoh" tone="lime" progress={68} />
        <AdminStatCard icon={MapPin} value="Pati" label="Sentra Kebun Terdaftar" tone="mint" progress={74} />
      </section>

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
            {['Semua', 'Menunggu Verifikasi'].map((status) => (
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
          <p className="mt-0.5 text-[8px] text-[#87918a]">{filteredApplications.length} calon mitra pada data tampilan contoh</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3e7] px-2.5 py-1.5 text-[8px] font-semibold text-[#a66a36]">
          <Clock3 className="h-3 w-3" /> Perlu ditinjau
        </span>
      </div>

      {/* BACKEND TODO:
          Fetch pending applications and protected document/photo links; verify identity, land size, tree counts, and consented coordinates.
      */}
      <section aria-label="Daftar calon mitra" className="grid gap-3 lg:grid-cols-2">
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
                {partner.documents.map((document) => (
                  <span key={document} className="inline-flex items-center gap-1 text-[8px] text-[#58705f]">
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-[#5b9b66]" /> {document}
                  </span>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                {/* BACKEND TODO:
                    Persist approval or rejection decisions with the reviewing admin ID and an auditable reason.
                */}
                <button
                  type="button"
                  disabled
                  title="Detail dokumen belum terhubung ke backend"
                  className="text-[8px] font-semibold text-[#3d7650] opacity-70"
                >
                  Lihat Detail Pendaftaran
                </button>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled
                    title="Persetujuan belum terhubung ke backend"
                    className="inline-flex items-center gap-1 rounded-md bg-[#14543d] px-2.5 py-1.5 text-[8px] font-semibold text-white opacity-60"
                  >
                    <Check className="h-3 w-3" /> Setujui
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Penolakan belum terhubung ke backend"
                    className="inline-flex items-center gap-1 rounded-md border border-[#eadedb] bg-white px-2.5 py-1.5 text-[8px] font-semibold text-[#a65f56] opacity-60"
                  >
                    <X className="h-3 w-3" /> Tolak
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

      <p className="text-center text-[8px] text-[#9aa39d]">
        Profil mitra adalah data tampilan contoh. Hubungkan verifikasi dokumen ke layanan backend sebelum menyetujui atau menolak pendaftaran.
      </p>
    </div>
  )
}
