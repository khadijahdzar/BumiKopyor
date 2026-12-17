import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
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
import { apiRequest } from '../utils/apiClient'

const DEFAULT_MAP_CENTER = { latitude: -6.5110016, longitude: 111.0320124 }
const INITIAL_MAP_ZOOM = 13

function hasCoordinates(farm) {
  return Number.isFinite(farm?.latitude) &&
    farm.latitude >= -90 &&
    farm.latitude <= 90 &&
    Number.isFinite(farm?.longitude) &&
    farm.longitude >= -180 &&
    farm.longitude <= 180
}

function getGoogleMapsUrl(farm) {
  const coordinates = hasCoordinates(farm) ? `${farm.latitude},${farm.longitude} ` : ''
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${coordinates}${farm.name} ${farm.location}`)}`
}

function getWhatsAppNumber(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

function createFarmMarkerIcon(index, selected) {
  const background = selected ? '#14543d' : '#65a30d'
  return divIcon({
    className: '',
    html: `<span style="display:flex;width:32px;height:38px;align-items:center;justify-content:center;border:3px solid white;border-radius:50% 50% 50% 0;background:${background};color:white;font-size:12px;font-weight:700;box-shadow:0 2px 8px #0005;transform:rotate(-45deg)"><span style="transform:rotate(45deg)">${index + 1}</span></span>`,
    iconSize: [32, 38],
    iconAnchor: [16, 38],
    popupAnchor: [0, -34],
  })
}

function MapViewport({ farms, focusedFarm, zoom }) {
  const map = useMap()

  useEffect(() => {
    const locatedFarms = farms.filter(hasCoordinates)
    if (locatedFarms.length) {
      map.fitBounds(
        locatedFarms.map((farm) => [farm.latitude, farm.longitude]),
        { padding: [36, 36], maxZoom: INITIAL_MAP_ZOOM },
      )
    }
  }, [farms, map])

  useEffect(() => {
    if (focusedFarm && hasCoordinates(focusedFarm)) {
      map.flyTo([focusedFarm.latitude, focusedFarm.longitude], zoom, { duration: 0.5 })
    } else {
      map.setZoom(zoom)
    }
  }, [focusedFarm, map, zoom])

  return null
}

export default function KebunPage() {
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Semua Kebun')
  const [selectedId, setSelectedId] = useState(null)
  const [mapZoom, setMapZoom] = useState(INITIAL_MAP_ZOOM)

  useEffect(() => {
    let active = true
    apiRequest('/api/partners')
      .then((partners) => {
        const verifiedFarms = partners.map((partner) => ({
          ...partner,
          name: partner.farm || partner.name,
          location: partner.location || '',
          address: partner.address || '',
          verified: true,
          rating: null,
          reviews: null,
          focus: partner.focus || partner.farm || '',
          trees: partner.trees || '',
          tags: Array.isArray(partner.tags) ? partner.tags : [],
        }))
        if (active) {
          setFarms(verifiedFarms)
          setSelectedId(verifiedFarms[0]?.id || null)
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Kebun gagal dimuat dari server.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const filters = useMemo(
    () => ['Semua Kebun', ...new Set(farms.flatMap((farm) => farm.tags))],
    [farms],
  )

  const filtered = useMemo(() => {
    let list = [...farms]
    if (filter !== 'Semua Kebun') {
      list = list.filter((farm) => farm.tags.includes(filter))
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (farm) =>
          (farm.name || '').toLowerCase().includes(q) ||
          (farm.location || '').toLowerCase().includes(q) ||
          (farm.focus || '').toLowerCase().includes(q),
      )
    }
    return list
  }, [farms, query, filter])

  const selected = filtered.find((farm) => farm.id === selectedId) || filtered[0] || null
  const selectedMapLink = selected
    ? getGoogleMapsUrl(selected)
    : 'https://www.google.com/maps/search/Kebun+Kopyor+Pati'

  const selectFarm = (farm) => {
    setSelectedId(farm.id)
  }

  const changeMapZoom = (change) => {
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
          {filters.map((f) => (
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
      {loading && <p role="status" className="mt-4 text-sm text-gray-500">Memuat kebun terverifikasi...</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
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
            <span className="hidden shrink-0 text-[10px] text-gray-400 sm:inline">Daftar dari MongoDB</span>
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
                          {farm.rating ? farm.rating : '—'}
                          {farm.reviews ? <span className="font-normal text-gray-400">({farm.reviews})</span> : null}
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
          <MapContainer
            center={[DEFAULT_MAP_CENTER.latitude, DEFAULT_MAP_CENTER.longitude]}
            zoom={mapZoom}
            zoomControl={false}
            scrollWheelZoom
            className="absolute inset-0 z-0 h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewport farms={filtered} focusedFarm={selectedId ? selected : null} zoom={mapZoom} />
            {filtered.filter(hasCoordinates).map((farm) => {
              const markerIndex = farms.findIndex((item) => item.id === farm.id)
              return (
                <Marker
                  key={farm.id}
                  position={[farm.latitude, farm.longitude]}
                  icon={createFarmMarkerIcon(markerIndex, selected?.id === farm.id)}
                  eventHandlers={{ click: () => setSelectedId(farm.id) }}
                >
                  <Popup>
                    <div className="w-56">
                      {farm.image && <img src={farm.image} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />}
                      <strong className="block text-sm">{farm.name}</strong>
                      <span className="block text-xs text-gray-600">{farm.location}</span>
                      <span className="mt-1 block text-xs">{farm.address}</span>
                      <span className="mt-1 block text-xs">{farm.focus}</span>
                      <span className="mt-1 block text-xs">{farm.trees}</span>
                      {farm.phone && <a className="mt-2 inline-block text-xs font-semibold text-green-800" href={`https://wa.me/${getWhatsAppNumber(farm.phone)}`}>Hubungi mitra</a>}
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[400] bg-[#e3efe7]/10" />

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
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-gray-500">{selected.location} · ★ {selected.rating || '—'}</p>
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
                {selected.phone && <a
                  href={`https://wa.me/${getWhatsAppNumber(selected.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#14452B]/20 px-2 text-[9px] font-semibold text-[#14452B] transition hover:bg-[#F3F7F4]"
                >
                  <Phone className="h-3 w-3" /> Hubungi Mitra
                </a>}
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
        Peta dasar dari OpenStreetMap; marker dimuat dari API untuk mitra terverifikasi yang memiliki koordinat.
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
