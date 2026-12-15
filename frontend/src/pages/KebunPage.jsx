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
  Minus,
  Plus,
  Navigation,
} from 'lucide-react'
import WordReveal from '../components/WordReveal'

const DEFAULT_MAP_CENTER = { latitude: -6.5110016, longitude: 111.0320124 }
const INITIAL_MAP_ZOOM = 15

function getMapUrl(farm, zoom) {
  const center = farm || DEFAULT_MAP_CENTER
  const zoomScale = 2 ** (13 - zoom)
  const longitudeOffset = 0.16 * zoomScale
  const latitudeOffset = 0.12 * zoomScale
  const bounds = [
    center.longitude - longitudeOffset,
    center.latitude - latitudeOffset,
    center.longitude + longitudeOffset,
    center.latitude + latitudeOffset,
  ].join(',')
  const marker = farm ? `&marker=${farm.latitude},${farm.longitude}` : ''

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik${marker}`
}

function getGoogleMapsUrl(farm) {
  return `https://www.google.com/maps?cid=${farm.googleMapsCid}`
}

function getFlyOffset(from, to, zoom) {
  if (!from || !to || from.id === to.id) return { x: 0, y: 0 }

  const worldScale = (256 * 2 ** zoom) / 360
  const latitudeToMercatorY = (latitude) => {
    const radians = (latitude * Math.PI) / 180
    return (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2
  }
  const worldHeight = 256 * 2 ** zoom
  const x = (from.longitude - to.longitude) * worldScale
  const y = (latitudeToMercatorY(from.latitude) - latitudeToMercatorY(to.latitude)) * worldHeight

  return {
    x: Math.max(-64, Math.min(64, x)),
    y: Math.max(-64, Math.min(64, y)),
  }
}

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
    address: 'Jl. Tayu - Puncel, RT.06/RW.01, Krajan Kinanti, Kenanti, Kec. Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.4909877,
    longitude: 111.0415096,
    googleMapsCid: '4900132187813058367',
    phone: '+62 821-3400-8512',
    focus: 'Kelapa kopyor segar Grade A & daging kopyor',
    trees: 520,
    tags: ['Sentra Produksi', 'Siap Kunjung'],
    filter: 'Sentra Produksi',
  },
  {
    id: 2,
    name: 'Kampoeng Kopyor Pati',
    verified: true,
    rating: 5.0,
    reviews: 64,
    location: 'Sendangrejo, Tayu, Pati',
    address: 'Jl. Raya Tayu Pati Bondol 02/01, Sendangrejo, Tayu, Ketapang, Sendangrejo, Pati, Kabupaten Pati, Jawa Tengah 59155',
    latitude: -6.5608056,
    longitude: 111.0366816,
    googleMapsCid: '15715356415501466805',
    phone: '+62 812-3456-7890',
    focus: 'Sentra produksi dan agrowisata kopyor',
    trees: 380,
    tags: 'Bibit & Perbibitan',
    filter: 'Bibit & Perbibitan',
  },
  {
    id: 3,
    name: 'Kebun Kelapa Kopyor Agro Potensi',
    verified: true,
    rating: 4.8,
    reviews: 41,
    location: 'Ngagel, Dukuhseti, Pati',
    address: 'G25Q+F3F, Jl. Poh Gading, Cepoko, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.491304,
    longitude: 111.0376679,
    googleMapsCid: '11467838115376911511',
    phone: '+62 813-2211-4455',
    focus: 'Budidaya kelapa kopyor',
    trees: 210,
    tags: ['Wisata Edukasi'],
    filter: 'Wisata Edukasi',
  },
  {
    id: 4,
    name: 'Kebun kopyor mbah nyumi',
    verified: true,
    rating: 4.7,
    reviews: 89,
    location: 'Ngagel, Dukuhseti, Pati',
    address: 'G25P+GH7, Jl. Poh Gading, Cepoko, Ngagel, Kec. Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.4912065,
    longitude: 111.0364352,
    googleMapsCid: '2696842254388922885',
    phone: '+62 857-1111-2233',
    focus: 'Kebun kelapa kopyor',
    trees: 740,
    tags: ['Sentra Produksi', 'Wisata Edukasi'],
    filter: 'Sentra Produksi',
  },
  {
    id: 5,
    name: 'Centra kelapa kopyor',
    verified: true,
    rating: 4.6,
    reviews: 33,
    location: 'Sambiroto, Tayu, Pati',
    address: 'F373+CFG, Unnamed Road, Belah Lor, Sambiroto, Kec. Tayu, Kabupaten Pati, Jawa Tengah 59155',
    latitude: -6.5364345,
    longitude: 111.0536999,
    googleMapsCid: '10040126259222200511',
    phone: '+62 822-9988-7766',
    focus: 'Kopyor potong langsung & olahan lokal',
    trees: 290,
    tags: ['Kopyor Potong Langsung'],
    filter: 'Kopyor Potong Langsung',
  },
  {
    id: 6,
    name: 'Omah Kopyor Ngagel',
    verified: true,
    rating: 4.8,
    reviews: 41,
    location: 'Ngagel, Dukuhseti, Pati',
    address: 'Jl. Poh Gading, RT.04/RW.02, Cepoko, Ngagel, Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.4912448,
    longitude: 111.0376184,
    googleMapsCid: '10765849709780814573',
    phone: '+62 813-2211-4455',
    focus: 'Budidaya kelapa kopyor',
    trees: 210,
    tags: ['Sentra Produksi'],
    filter: 'Sentra Produksi',
  },
  {
    id: 7,
    name: 'Kelapa Kopyor Dukuhseti',
    verified: true,
    rating: 4.7,
    reviews: 33,
    location: 'Ngagel, Dukuhseti, Pati',
    address: 'Jl. Ngagel No.006/004, Cepoko, Ngagel, Kec. Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.490773,
    longitude: 111.0340695,
    googleMapsCid: '8144184825697810907',
    phone: '+62 822-9988-7766',
    focus: 'Budidaya dan penjualan kelapa kopyor',
    trees: 290,
    tags: ['Kopyor Potong Langsung'],
    filter: 'Kopyor Potong Langsung',
  },
  {
    id: 8,
    name: 'Bibit Kopyor Greenhouse Nusantara',
    verified: true,
    rating: 4.6,
    reviews: 33,
    location: 'Alasdowo, Dukuhseti, Pati',
    address: 'Sekrangkong RT 02, RW.03, Dukuh Seti, Alasdowo, Kec. Dukuhseti, Kabupaten Pati, Jawa Tengah 59158',
    latitude: -6.4712033,
    longitude: 111.0370704,
    googleMapsCid: '652023507892776185',
    phone: '+62 813-2211-4455',
    focus: 'Pembibitan kelapa kopyor',
    trees: 210,
    tags: ['Bibit & Perbibitan'],
    filter: 'Bibit & Perbibitan',
  },
]

const FILTERS = [
  'Semua Kebun',
  'Sentra Produksi',
  'Bibit & Perbibitan',
  'Wisata Edukasi',
  'Kopyor Potong Langsung',
]

export default function KebunPage() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Semua Kebun')
  const [selectedId, setSelectedId] = useState(1)
  const [mapZoom, setMapZoom] = useState(INITIAL_MAP_ZOOM)
  const [mapAnimation, setMapAnimation] = useState({ x: 0, y: 0, scale: 1 })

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
  const selectedMapLink = selected
    ? getGoogleMapsUrl(selected)
    : 'https://www.google.com/maps/search/Kebun+Kopyor+Pati'

  const selectFarm = (farm) => {
    const offset = getFlyOffset(selected, farm, mapZoom)
    setMapAnimation({ ...offset, scale: 1.06 })
    setSelectedId(farm.id)
  }

  const changeMapZoom = (change) => {
    setMapAnimation({ x: 0, y: 0, scale: change > 0 ? 0.94 : 1.06 })
    setMapZoom((current) => Math.max(13, Math.min(17, current + change)))
  }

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
                    onClick={() => selectFarm(farm)}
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
          <motion.div
            key={`${selected?.id || 'none'}-${mapZoom}`}
            initial={{ opacity: 0.88, ...mapAnimation }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 0.61, 0.36, 1] }}
            className="absolute inset-0 overflow-hidden bg-[#e7f0e9]"
          >
            <div className="absolute inset-0">
              <iframe
                title="Peta kebun kopyor dari OpenStreetMap"
                src={getMapUrl(selected, mapZoom)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#e3efe7]/45" />
          </motion.div>

          <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
            <span className="rounded-full border border-white/80 bg-white/90 px-3 py-2 text-[10px] font-bold text-[#14452B] shadow-sm backdrop-blur">
              Peta Kebun Pati
            </span>
          </div>

          <div className="absolute right-3 top-14 z-20 flex flex-col overflow-hidden rounded-xl border border-white/80 bg-white/95 shadow-sm sm:right-4 sm:top-[4.5rem]">
            <button type="button" onClick={() => changeMapZoom(1)} disabled={mapZoom >= 17} aria-label="Perbesar peta" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B] disabled:cursor-not-allowed disabled:opacity-40">
              <Plus className="h-4 w-4" />
            </button>
            <span className="h-px bg-gray-100" />
            <button type="button" onClick={() => changeMapZoom(-1)} disabled={mapZoom <= 13} aria-label="Perkecil peta" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B] disabled:cursor-not-allowed disabled:opacity-40">
              <Minus className="h-4 w-4" />
            </button>
            <span className="h-px bg-gray-100" />
            <a href={selectedMapLink} target="_blank" rel="noreferrer" aria-label="Buka lokasi di Google Maps" className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B]">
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
                  href={getGoogleMapsUrl(selected)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-[#14452B] px-2 text-[9px] font-semibold text-white transition hover:bg-[#113B24]"
                >
                  <ExternalLink className="h-3 w-3" /> Lihat Lokasi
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
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-gray-500">
        Peta dasar dari OpenStreetMap. Pin mengikuti kebun yang dipilih.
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
