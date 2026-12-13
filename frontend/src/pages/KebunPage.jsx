// frontend/src/pages/KebunPage.jsx
import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import {
  MapPin,
  Search,
  Star,
  BadgeCheck,
  Phone,
  ExternalLink,
  Trees,
  Filter,
  ChevronRight,
  Layers,
  Minus,
  Plus,
  Navigation,
} from 'lucide-react'
import WordReveal from '../components/WordReveal'

const PATI_MAP_BOUNDS = '110.8032379,-7.0036692,111.2708893,-6.4105008'
const PATI_MAP_URL = `https://www.openstreetmap.org/export/embed.html?bbox=${PATI_MAP_BOUNDS}&layer=mapnik`
const PATI_MAP_LINK = `https://www.openstreetmap.org/?bbox=${PATI_MAP_BOUNDS}`

// BACKEND TODO:
// Fetch verified farm profiles and contact data; store owner-consented coordinates and only render precise markers for verified locations.
const FARMS = [
  {
    id: 1,
    name: 'Agro Kopyor Kenanti',
    verified: true,
    rating: 4.9,
    reviews: 128,
    location: 'Dukuhseti, Pati',
    address: 'Jl. Raya Dukuhseti KM 3, Pati',
    phone: '+62 821-3400-8512',
    focus: 'Kelapa kopyor segar Grade A & daging kopyor',
    trees: 520,
    tags: ['Sentra Produksi', 'Siap Kunjung'],
    filter: 'Sentra Produksi',
  },
  {
    id: 2,
    name: 'Sentra Bibit Kelapa Kopyor Genjah Beringin Dewantara',
    verified: true,
    rating: 5.0,
    reviews: 64,
    location: 'Margoyoso, Pati',
    address: 'Dusun Beringin, Margoyoso',
    phone: '+62 812-3456-7890',
    focus: 'Bibit kopyor genjah & pendampingan kebun',
    trees: 380,
    tags: 'Bibit & Perbibitan',
    filter: 'Bibit & Perbibitan',
  },
  {
    id: 3,
    name: 'Bibit Kopyor Greenhouse Nusantara',
    verified: true,
    rating: 4.8,
    reviews: 41,
    location: 'Tayu, Pati',
    address: 'Kawasan Greenhouse Tayu',
    phone: '+62 813-2211-4455',
    focus: 'Greenhouse & pembibitan modern',
    trees: 210,
    tags: ['Wisata Edukasi'],
    filter: 'Wisata Edukasi',
  },
  {
    id: 4,
    name: 'Kampung Kopyor Pati',
    verified: true,
    rating: 4.7,
    reviews: 89,
    location: 'Gembong, Pati',
    address: 'Desa Gembong RT 02',
    phone: '+62 857-1111-2233',
    focus: 'Klaster petani & agrowisata kopyor',
    trees: 740,
    tags: ['Sentra Produksi', 'Wisata Edukasi'],
    filter: 'Sentra Produksi',
  },
  {
    id: 5,
    name: 'Kebun Kelapa Kopyor Agro Potensi',
    verified: true,
    rating: 4.6,
    reviews: 33,
    location: 'Cluwak, Pati',
    address: 'Jl. Raya Cluwak–Pati',
    phone: '+62 822-9988-7766',
    focus: 'Kopyor potong langsung & olahan lokal',
    trees: 290,
    tags: ['Kopyor Potong Langsung'],
    filter: 'Kopyor Potong Langsung',
  },
]

const FILTERS = [
  'Semua Kebun',
  'Sentra Produksi',
  'Bibit & Perbibitan',
  'Wisata Edukasi',
  'Kopyor Potong Langsung',
]

const MAP_MARKERS = [
  { id: 'production', x: '30%', y: '63%', color: '#b85b19', label: 'Sentra produksi' },
  { id: 'nursery', x: '69%', y: '43%', color: '#14452B', label: 'Pembibitan' },
  { id: 'education', x: '48%', y: '77%', color: '#9b6b56', label: 'Wisata edukasi' },
]

export default function KebunPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Semua Kebun')
  const [selectedId, setSelectedId] = useState(1)
  const [mapZoom, setMapZoom] = useState(1)

  const filtered = useMemo(() => {
    let list = [...FARMS]
    if (filter !== 'Semua Kebun') {
      list = list.filter((f) => f.filter === filter || (Array.isArray(f.tags) && f.tags.includes(filter)))
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.location.toLowerCase().includes(q) ||
          f.focus.toLowerCase().includes(q),
      )
    }
    return list.sort((a, b) => b.rating - a.rating)
  }, [query, filter])

  const selected = filtered.find((farm) => farm.id === selectedId) || filtered[0] || null

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-5 md:px-8 md:pt-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">
          Koneksi Agrowisata & Sentra Produksi
        </p>
        <WordReveal
          text="Eksplorasi Kebun & Sentra Kopyor Terverifikasi Pati"
          className="mt-2 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl md:text-4xl"
        />
        <p className="mt-3 text-sm leading-relaxed text-gray-500">
          Temukan lokasi kebun kopyor genjah, sentra pembibitan, kuliner, dan agrowisata kopyor asli
          langsung di sentra pertanian pesisir utara Pati, Jawa Tengah.
        </p>
      </div>

      {/* Search + filters */}
      <div className="mt-6 flex flex-col gap-3 sm:mt-8">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kebun kopyor di daerah Pati..."
            className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none ring-[#795548]/20 focus:border-[#795548] focus:ring-2"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
                filter === f
                  ? 'bg-[#795548] text-white shadow-sm'
                  : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-[#F3F7F4]'
              }`}
            >
              {f === 'Semua Kebun' ? (
                <span className="inline-flex items-center gap-1.5">
                  <Filter className="h-3 w-3" />
                  {f}
                </span>
              ) : (
                f
              )}
            </button>
          ))}
        </div>
      </div>

      {/* List + Map */}
      <div className="mt-6 grid gap-4 lg:mt-8 lg:h-[540px] lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)] lg:gap-4 xl:h-[580px]">
        {/* Farm list */}
        <div className="flex min-h-[420px] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:h-full">
          <div className="flex min-h-12 items-center justify-between gap-2 border-b border-gray-100 px-4 sm:px-5">
            <h2 className="flex min-w-0 items-center gap-2 text-sm font-bold text-gray-900">
              <Filter className="h-3.5 w-3.5 shrink-0 text-[#28633d]" />
              <span className="truncate">Daftar Kebun Pati</span>
              <span className="shrink-0 rounded-full bg-[#EBF3EE] px-2 py-0.5 text-[10px] font-semibold text-[#14452B]">
                {filtered.length} Hasil
              </span>
            </h2>
            <span className="hidden shrink-0 text-[10px] text-gray-400 sm:inline">Urutkan: Rating Tertinggi</span>
          </div>
          <ul className="min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto">
            {filtered.map((farm, i) => {
              const active = selected?.id === farm.id
              return (
                <motion.li
                  key={farm.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.2) }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(farm.id)}
                    className={`flex min-h-[96px] w-full items-center gap-3 px-3 py-2.5 text-left transition sm:px-4 ${
                      active ? 'bg-[#f5f0ee]/80' : 'hover:bg-[#F7F9F6]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex min-w-0 items-center gap-2">
                        {farm.verified && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#EBF3EE] px-1.5 py-0.5 text-[9px] font-bold text-[#14452B]">
                            <BadgeCheck className="h-3 w-3" /> Terverifikasi
                          </span>
                        )}
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-gray-800">
                          <Star className="h-3 w-3 fill-[#d89536] text-[#d89536]" />
                          {farm.rating}
                          <span className="font-normal text-gray-400">({farm.reviews})</span>
                        </span>
                      </div>
                      <h3 className="mt-1 line-clamp-1 text-[12px] font-bold leading-snug text-[#113B24] sm:text-[13px]">
                        {farm.name}
                      </h3>
                      <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[10px] text-gray-500">
                        <span className="flex min-w-0 items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-[#14452B]" />
                          {farm.location}
                        </span>
                        <span className="hidden truncate sm:inline">· {farm.address}</span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[10px] leading-relaxed text-gray-500">{farm.focus}</p>
                      <div className="mt-1 flex min-w-0 items-center gap-1.5">
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#F3F7F4] px-1.5 py-0.5 text-[9px] font-semibold text-[#14452B]">
                          <Trees className="h-2.5 w-2.5" /> {farm.trees}
                        </span>
                        {(Array.isArray(farm.tags) ? farm.tags : [farm.tags]).filter(Boolean).slice(0, 1).map((t) => (
                          <span
                            key={t}
                            className="truncate rounded-full bg-gray-50 px-1.5 py-0.5 text-[9px] font-medium text-gray-600"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${active ? 'bg-[#14452B] text-white' : 'bg-gray-100 text-gray-500'}`}>
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </button>
                </motion.li>
              )
            })}
            {filtered.length === 0 && (
              <li className="px-5 py-12 text-center text-sm text-gray-500">
                Tidak ada kebun yang cocok. Coba ubah filter atau kata kunci.
              </li>
            )}
          </ul>
        </div>

        {/* Map panel */}
        <div className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-gray-100 bg-[#e8efe9] shadow-sm sm:h-[440px] lg:h-full">
          <div className="absolute inset-0 overflow-hidden bg-[#e7f0e9]">
            <div className="absolute inset-0 transition-transform duration-300" style={{ transform: `scale(${mapZoom})` }}>
              <iframe
                title="Peta wilayah Kabupaten Pati dari OpenStreetMap"
                src={PATI_MAP_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#e3efe7]/45" />
            {MAP_MARKERS.map((marker) => (
              <span
                key={marker.id}
                aria-hidden="true"
                title={`${marker.label} (ilustrasi)`}
                className="pointer-events-none absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-white shadow-md"
                style={{ left: marker.x, top: marker.y, backgroundColor: marker.color }}
              >
                <MapPin className="h-3.5 w-3.5" />
              </span>
            ))}
          </div>

          <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
            <span className="rounded-full border border-white/80 bg-white/90 px-3 py-2 text-[10px] font-bold text-[#14452B] shadow-sm backdrop-blur">
              Peta Kebun Pati
            </span>
            <div className="flex items-center gap-1 rounded-full border border-white/80 bg-white/90 p-1 shadow-sm backdrop-blur">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#14452B] px-2.5 py-1.5 text-[9px] font-bold text-white">
                <Layers className="h-3 w-3" /> Peta
              </span>
              <button
                type="button"
                disabled
                title="Citra satelit belum tersedia"
                className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[9px] font-semibold text-gray-400"
              >
                Satelit
              </button>
            </div>
          </div>

          <div className="absolute right-3 top-14 z-20 flex flex-col overflow-hidden rounded-xl border border-white/80 bg-white/95 shadow-sm sm:right-4 sm:top-[4.5rem]">
            <button type="button" onClick={() => setMapZoom((current) => Math.min(1.5, current + 0.1))} aria-label="Perbesar peta" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B]">
              <Plus className="h-4 w-4" />
            </button>
            <span className="h-px bg-gray-100" />
            <button type="button" onClick={() => setMapZoom((current) => Math.max(1, current - 0.1))} aria-label="Perkecil peta" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B]">
              <Minus className="h-4 w-4" />
            </button>
            <span className="h-px bg-gray-100" />
            <a href={PATI_MAP_LINK} target="_blank" rel="noreferrer" aria-label="Buka peta OpenStreetMap" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B]">
              <Navigation className="h-4 w-4" />
            </a>
          </div>

          {selected ? (
            <article className="absolute left-3 top-[4.25rem] z-20 w-[calc(100%-72px)] max-w-[350px] rounded-2xl border border-white/90 bg-white/95 p-3 shadow-[0_8px_28px_rgba(17,59,36,0.16)] backdrop-blur-md sm:left-4 sm:top-[4.75rem] sm:p-3.5">
              <div className="flex gap-2.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B] sm:h-14 sm:w-14">
                  <Trees className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 text-[9px] font-semibold text-[#28633d]">
                    <BadgeCheck className="h-3 w-3" /> Mitra terverifikasi
                  </p>
                  <h3 className="mt-0.5 line-clamp-1 text-xs font-bold text-[#113B24]">{selected.name}</h3>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-gray-500">{selected.location} · ★ {selected.rating}</p>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-gray-600">{selected.focus}</p>
                </div>
              </div>
              <div className="mt-2.5 flex gap-2">
                <a
                  href={PATI_MAP_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#14452B] px-2 text-[9px] font-semibold text-white transition hover:bg-[#113B24]"
                >
                  <ExternalLink className="h-3 w-3" /> Lihat Peta Area
                </a>
                <a
                  href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#14452B]/20 px-2 text-[9px] font-semibold text-[#14452B] transition hover:bg-[#F3F7F4]"
                >
                  <Phone className="h-3 w-3" /> Hubungi Mitra
                </a>
              </div>
            </article>
          ) : (
            <div className="absolute left-3 top-16 z-20 rounded-xl bg-white/95 px-3 py-2 text-xs text-gray-500 shadow-sm">
              Tidak ada kebun yang cocok dengan pencarian.
            </div>
          )}

          <div className="absolute inset-x-3 bottom-10 z-20 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-xl border border-white/80 bg-white/90 px-3 py-2 text-[8px] font-medium text-gray-600 shadow-sm backdrop-blur sm:inset-x-4 sm:bottom-10 sm:gap-x-4 sm:text-[9px]">
            {MAP_MARKERS.map((marker) => (
              <span key={marker.id} className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: marker.color }} />
                {marker.label}
              </span>
            ))}
            <span className="text-gray-400">· titik ilustrasi</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-gray-500">
        Peta dasar dari OpenStreetMap. Penanda hanya ilustrasi sebaran; koordinat kebun yang akurat belum tersedia.
      </p>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-10 overflow-hidden rounded-[28px] bg-[#0d2e1c] px-5 py-10 text-center sm:px-10 sm:py-12"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#b8d7bf]">
          Program Agrowisata & Kunjungan Kebun
        </p>
        <h2 className="mx-auto mt-2 max-w-xl text-xl font-bold text-white sm:text-2xl md:text-3xl">
          Tertarik Mengunjungi Kebun Mitra Kopyor Langsung?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-white/65">
          Jadwalkan kunjungan edukasi, tasting kopyor, atau tur kebun bersama petani mitra terverifikasi
          di Dukuhseti, Tayu, dan sekitarnya.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href="https://wa.me/6282134008512"
            className="inline-flex rounded-2xl bg-[#65a30d] px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#4d7c0f]"
          >
            Jadwalkan Kunjungan Kebun
          </a>
          <a
            href="https://wa.me/6282134008512"
            className="inline-flex rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
          >
            Konsultasi dengan Agrowisata
          </a>
        </div>
      </motion.div>
    </div>
  )
}
