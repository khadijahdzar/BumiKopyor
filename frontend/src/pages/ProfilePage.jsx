import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Camera, Check, ChevronRight, CircleUserRound, Clock3,
  CreditCard, Eye, EyeOff, MapPin, PackageCheck, Plus, ShieldCheck, Trash2, Truck,
  UserRound, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../utils/apiClient'
import formatCurrency from '../utils/formatCurrency'
import GoogleAuthButton from '../components/GoogleAuthButton'

const INITIAL_PROFILE = {
  name: '',
  email: '',
  phone: '',
  birthday: '',
  gender: '',
  photoUrl: '',
}

const EMPTY_ADDRESS = {
  receiverName: '',
  phone: '',
  province: '',
  regency: '',
  district: '',
  village: '',
  postalCode: '',
  street: '',
  note: '',
}

const ORDER_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'awaiting', label: 'Menunggu Pembayaran' },
  { id: 'processing', label: 'Diproses' },
  { id: 'shipped', label: 'Dikirim' },
  { id: 'completed', label: 'Selesai' },
  { id: 'cancelled', label: 'Dibatalkan' },
]

const ORDER_STATUS = {
  awaiting: { label: 'Menunggu Pembayaran', className: 'bg-amber-50 text-amber-800' },
  processing: { label: 'Diproses', className: 'bg-blue-50 text-blue-800' },
  shipped: { label: 'Dikirim', className: 'bg-cyan-50 text-cyan-800' },
  completed: { label: 'Selesai', className: 'bg-[#EBF3EE] text-[#14452B]' },
  cancelled: { label: 'Dibatalkan', className: 'bg-red-50 text-red-700' },
}

function mapAddress(address) {
  return {
    id: address.id,
    receiverName: address.recipient || '',
    phone: address.phone || '',
    province: address.province || '',
    regency: address.regency || address.city || '',
    district: address.district || '',
    village: address.village || '',
    postalCode: address.postalCode || '',
    street: address.street || '',
    note: address.note || '',
    isPrimary: Boolean(address.isDefault),
  }
}

function mapOrderStatus(status) {
  switch ((status || '').toLowerCase()) {
    case 'pending': return 'awaiting'
    case 'settlement':
    case 'capture':
    case 'success':
    case 'paid': return 'completed'
    case 'expire':
    case 'cancel':
    case 'deny':
    case 'failure': return 'cancelled'
    default: return 'processing'
  }
}

function mapOrder(order) {
  return {
    id: order.orderId,
    date: order.transactionTime || order.createdAt,
    status: mapOrderStatus(order.status),
    total: order.amount,
    payment: order.paymentType || 'Belum diketahui',
    lines: (order.items || []).map((line) => ({
      name: line.name,
      image: line.image,
      unit: line.unit,
      unitPrice: line.unitPrice,
      quantity: line.quantity,
    })),
  }
}

const tabs = [
  { id: 'personal', label: 'Informasi Pribadi', icon: UserRound },
  { id: 'addresses', label: 'Alamat Pengiriman', icon: MapPin },
  { id: 'orders', label: 'Riwayat Pesanan', icon: PackageCheck },
  { id: 'settings', label: 'Pengaturan Akun', icon: ShieldCheck },
]

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Tanggal tidak tersedia' : new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(date)
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block text-xs font-semibold text-gray-700 ${className}`}>
      {label}
      {children}
    </label>
  )
}

function inputClass(disabled = false) {
  return `mt-1.5 min-h-11 w-full rounded-xl border border-gray-200 px-3 text-sm text-gray-800 outline-none transition focus:border-[#14452B] focus:ring-2 focus:ring-[#14452B]/10 ${disabled ? 'bg-gray-50 text-gray-500' : 'bg-white'}`
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Foto profil gagal dibaca.'))
      }
    }
    reader.onerror = () => reject(new Error('Foto profil gagal dibaca.'))
    reader.readAsDataURL(file)
  })
}

export default function ProfilePage() {
  const { user, isAuthenticated, isAuthLoading, logout, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const initialProfile = useMemo(() => ({
    ...INITIAL_PROFILE,
    name: user?.name || INITIAL_PROFILE.name,
    email: user?.email || INITIAL_PROFILE.email,
  }), [user])
  const [profile, setProfile] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadedEmail, setLoadedEmail] = useState('')
  const [notice, setNotice] = useState('')
  const [activeTab, setActiveTab] = useState('personal')
  const [addresses, setAddresses] = useState([])
  const [orders, setOrders] = useState([])
  const [addressDraft, setAddressDraft] = useState(null)
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [orderFilter, setOrderFilter] = useState('all')
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [showPasswords, setShowPasswords] = useState(false)

  useEffect(() => {
    if (isAuthLoading) return
    let active = true
    if (!isAuthenticated) return () => { active = false }
    Promise.all([
      apiRequest('/api/auth/profile')
        .then((result) => {
          if (!active) return
          const nextProfile = {
            ...INITIAL_PROFILE,
            name: result.name || user?.name || '',
            email: result.email || user?.email || '',
            phone: result.phone || '',
            birthday: result.birthday || '',
            gender: result.gender || '',
            photoUrl: result.avatarUrl || user?.picture || '',
            city: result.city || '',
            bio: result.bio || '',
          }
          setProfile(nextProfile)
          setDraft(nextProfile)
          setAddresses((result.addresses || []).map(mapAddress))
        })
        .catch((loadError) => {
          if (active) {
            setProfile(initialProfile)
            setDraft(initialProfile)
            setAddresses([])
            setNotice(loadError.message || 'Profil gagal dimuat dari server.')
          }
        }),
      apiRequest('/api/payments/my-orders')
        .then((result) => {
          if (active) setOrders(result.map(mapOrder))
        })
        .catch((loadError) => {
          if (active) {
            setOrders([])
            setNotice(loadError.message || 'Riwayat pesanan gagal dimuat dari server.')
          }
        }),
    ]).finally(() => {
      if (active) setLoadedEmail(user?.email || '')
    })
    return () => { active = false }
  }, [initialProfile, isAuthenticated, isAuthLoading, user?.email, user?.name, user?.picture])

  const profileLoading = isAuthLoading || (isAuthenticated && loadedEmail !== (user?.email || ''))
  const displayProfile = isAuthenticated && !profileLoading
    ? profile
    : initialProfile
  const visibleAddresses = isAuthenticated && !profileLoading ? addresses : []
  const filteredOrders = isAuthenticated && !profileLoading
    ? orders.filter((order) => orderFilter === 'all' || order.status === orderFilter)
    : []

  const updateDraft = (event) => {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  const beginEditing = () => {
    setDraft(profile)
    setEditing(true)
    setNotice('')
  }

  const cancelEditing = () => {
    setDraft(profile)
    setEditing(false)
    setNotice('Perubahan profil dibatalkan.')
  }

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Gunakan foto berformat JPG, PNG, atau WebP.')
      event.target.value = ''
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setNotice('Ukuran foto maksimal 3 MB.')
      event.target.value = ''
      return
    }
    try {
      const photoUrl = await readImageAsDataUrl(file)
      setDraft((current) => ({ ...current, photoUrl }))
      setNotice('Foto siap disimpan bersama perubahan profil.')
    } catch (photoError) {
      setNotice(photoError.message || 'Foto profil gagal dibaca.')
      event.target.value = ''
    }
  }

  const handleProfileSave = async (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu untuk menyimpan perubahan profil.')
      return
    }
    if (!/^[+0-9()\s-]{8,20}$/.test(draft.phone)) {
      setNotice('Masukkan nomor telepon yang valid (8–20 karakter).')
      return
    }
    setSaving(true)
    setNotice('')
    try {
      const avatarUrl = draft.photoUrl
      const result = await apiRequest('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: draft.name,
          phone: draft.phone,
          city: profile.city || '',
          birthday: draft.birthday,
          gender: draft.gender,
          bio: profile.bio || '',
          avatarUrl,
          addresses: addresses.map((address) => ({
            id: address.id,
            label: 'Pengiriman',
            recipient: address.receiverName,
            phone: address.phone,
            street: address.street,
            city: address.regency,
            province: address.province,
            regency: address.regency,
            district: address.district,
            village: address.village,
            postalCode: address.postalCode,
            note: address.note,
            isDefault: address.isPrimary,
          })),
        }),
      })
      const savedProfile = { ...draft, photoUrl: result.avatarUrl || avatarUrl }
      setProfile(savedProfile)
      setDraft(savedProfile)
      setAddresses((result.addresses || []).map(mapAddress))
      setEditing(false)
      setNotice('Perubahan profil dan foto berhasil disimpan.')
    } catch (saveError) {
      setNotice(saveError.message || 'Profil gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const openNewAddress = () => {
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu untuk menambahkan alamat.')
      return
    }
    setEditingAddressId(null)
    setAddressDraft({ ...EMPTY_ADDRESS })
  }

  const openEditAddress = (address) => {
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu untuk mengubah alamat.')
      return
    }
    setEditingAddressId(address.id)
    setAddressDraft({ ...address })
  }

  const saveAccountAddresses = async (nextAddresses) => {
    const result = await apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({
        name: profile.name,
        phone: profile.phone,
        city: profile.city || '',
        birthday: profile.birthday,
        gender: profile.gender,
        bio: profile.bio || '',
        avatarUrl: profile.photoUrl,
        addresses: nextAddresses.map((address) => ({
          id: address.id,
          label: 'Pengiriman',
          recipient: address.receiverName,
          phone: address.phone,
          street: address.street,
          city: address.regency,
          province: address.province,
          regency: address.regency,
          district: address.district,
          village: address.village,
          postalCode: address.postalCode,
          note: address.note,
          isDefault: Boolean(address.isPrimary),
        })),
      }),
    })
    setAddresses((result.addresses || []).map(mapAddress))
  }

  const handleAddressSubmit = async (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu untuk menyimpan alamat.')
      return
    }
    const nextAddresses = editingAddressId
      ? addresses.map((address) => address.id === editingAddressId
        ? { ...addressDraft, id: editingAddressId }
        : address)
      : [...addresses.map((address) => ({ ...address, isPrimary: false })), {
        ...addressDraft,
        id: window.crypto?.randomUUID?.() || `address-${Date.now()}`,
        isPrimary: addresses.length === 0,
      }]
    setSaving(true)
    try {
      await saveAccountAddresses(nextAddresses)
      setAddressDraft(null)
      setNotice('Alamat berhasil disimpan.')
    } catch (saveError) {
      setNotice(saveError.message || 'Alamat gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  const makePrimary = async (id) => {
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu.')
      return
    }
    setSaving(true)
    try {
      await saveAccountAddresses(addresses.map((address) => ({ ...address, isPrimary: address.id === id })))
      setNotice('Alamat utama berhasil diperbarui.')
    } catch (saveError) {
      setNotice(saveError.message || 'Alamat utama gagal diperbarui.')
    } finally {
      setSaving(false)
    }
  }

  const removeAddress = async (address) => {
    if (!window.confirm(`Hapus alamat untuk ${address.receiverName}?`)) return
    const remaining = addresses.filter((item) => item.id !== address.id)
    if (address.isPrimary && remaining.length > 0) remaining[0].isPrimary = true
    setSaving(true)
    try {
      await saveAccountAddresses(remaining)
      setNotice('Alamat berhasil dihapus.')
    } catch (saveError) {
      setNotice(saveError.message || 'Alamat gagal dihapus.')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      setNotice('Masuk ke akun terlebih dahulu untuk mengubah kata sandi.')
      return
    }
    if (passwords.next.length < 8) {
      setNotice('Kata sandi baru harus terdiri dari minimal 8 karakter.')
      return
    }
    if (passwords.next !== passwords.confirm) {
      setNotice('Konfirmasi kata sandi baru belum cocok.')
      return
    }
    setSaving(true)
    try {
      const result = await apiRequest('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.next }),
      })
      setNotice(result.message || 'Kata sandi berhasil diperbarui.')
      setPasswords({ current: '', next: '', confirm: '' })
    } catch (saveError) {
      setNotice(saveError.message || 'Kata sandi gagal diperbarui.')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (logoutError) {
      setNotice(logoutError.message || 'Logout gagal.')
    }
  }

  const handleGoogleAuth = async (credential) => {
    try {
      await signInWithGoogle(credential)
      setNotice('')
      return true
    } catch (authError) {
      setNotice(authError.message || 'Login Google gagal. Silakan coba kembali.')
      return false
    }
  }

  if (isAuthLoading) {
    return <div role="status" className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-gray-500">Memeriksa sesi akun...</div>
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:px-8 md:py-16">
        <section className="mx-auto max-w-md rounded-3xl border border-[#e7ece7] bg-white p-6 text-center shadow-sm sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B]">
            <CircleUserRound className="h-8 w-8" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#113B24]">Masuk ke akun BumiKopyor</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Masuk untuk melihat profil, alamat pengiriman, dan riwayat pesanan Anda.
          </p>
          <div className="mt-6">
            <GoogleAuthButton label="Masuk dengan Google" onGoogleAuth={handleGoogleAuth} />
          </div>
          {notice && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{notice}</p>}
          <div className="mt-5 flex items-center gap-3 text-[10px] font-bold tracking-[0.16em] text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            ATAU
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <Link to="/masuk" className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#14452B] px-4 text-sm font-semibold text-white transition hover:bg-[#113B24]">
            Masuk dengan email dan kata sandi <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-5 text-xs text-gray-500">
            Belum punya akun? <Link to="/daftar" className="font-semibold text-[#14452B] hover:underline">Daftar</Link>
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:px-8 md:pb-20 md:pt-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/" className="hover:text-[#14452B]">Beranda</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span aria-current="page" className="font-medium text-[#14452B]">Profil</span>
      </nav>

      <header className="rounded-3xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EBF3EE] text-[#14452B] ring-4 ring-[#F3F7F4]">
            {displayProfile.photoUrl ? <img src={displayProfile.photoUrl} alt={`Foto profil ${displayProfile.name}`} className="h-full w-full object-cover" /> : <CircleUserRound className="h-10 w-10" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#113B24]">{displayProfile.name || 'Profil Pengguna'}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">
                <Clock3 className="h-3 w-3" /> {profileLoading ? 'Memuat akun' : isAuthenticated ? 'Data akun' : 'Belum masuk'}
              </span>
            </div>
            <p className="mt-1 break-all text-sm text-gray-500">{displayProfile.email}</p>
            <p className="mt-1 text-xs text-gray-500">
              {isAuthenticated ? 'Profil dan riwayat dimuat dari backend.' : 'Masuk untuk melihat dan mengelola data akun.'}
            </p>
          </div>
          <Link to="/produk" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#14452B]/20 px-4 text-xs font-semibold text-[#14452B] transition hover:bg-[#F3F7F4]">
            Belanja produk <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {notice && (
        <div role="status" className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-[#d6e5d9] bg-[#F0F6F1] px-4 py-3 text-xs leading-relaxed text-[#14452B]">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Tutup pemberitahuan" className="shrink-0 rounded p-0.5 hover:bg-white/70"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Navigasi profil" className="grid grid-cols-2 gap-2 rounded-2xl border border-[#e7ece7] bg-white p-2 sm:grid-cols-4 lg:sticky lg:top-24 lg:grid-cols-1 lg:p-3">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setActiveTab(id)} aria-current={activeTab === id ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${activeTab === id ? 'bg-[#EBF3EE] text-[#14452B]' : 'text-gray-600 hover:bg-gray-50 hover:text-[#14452B]'}`}>
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-5">
          {activeTab === 'personal' && (
            <section className="rounded-2xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#113B24]">Informasi Pribadi</h2>
                  <p className="mt-1 text-xs text-gray-500">Kelola informasi dasar yang tersimpan di akun.</p>
                </div>
                {!editing && <button type="button" onClick={beginEditing} className="min-h-10 rounded-xl bg-[#14452B] px-4 text-xs font-semibold text-white transition hover:bg-[#113B24]">Edit Profil</button>}
              </div>

              <form onSubmit={handleProfileSave} className="mt-6">
                {editing && (
                  <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-[#F7F9F6] p-4">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#EBF3EE] text-[#14452B]">
                      {draft.photoUrl ? <img src={draft.photoUrl} alt="" className="h-full w-full object-cover" /> : <CircleUserRound className="h-8 w-8" />}
                    </div>
                    <div>
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-[#14452B] hover:bg-gray-50">
                        <Camera className="h-4 w-4" /> Pilih Foto Profil
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" />
                      </label>
                      <p className="mt-1.5 text-[10px] text-gray-500">Foto JPG, PNG, atau WebP hingga 3 MB akan disimpan ke profil.</p>
                    </div>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nama lengkap">
                    <input className={inputClass(!editing)} name="name" value={editing ? draft.name : displayProfile.name} onChange={updateDraft} required minLength={2} maxLength={100} readOnly={!editing} autoComplete="name" />
                  </Field>
                  <Field label="Email">
                    <input className={inputClass(true)} type="email" name="email" value={displayProfile.email} readOnly autoComplete="email" aria-describedby="email-note" />
                    <span id="email-note" className="mt-1 block text-[10px] font-normal text-gray-500">Email akun tidak dapat diubah dari halaman ini.</span>
                  </Field>
                  <Field label="Nomor telepon">
                    <input className={inputClass(!editing)} type="tel" name="phone" value={editing ? draft.phone : profile.phone} onChange={updateDraft} required readOnly={!editing} autoComplete="tel" placeholder={editing ? 'Contoh: 081234567890' : 'Belum diisi'} />
                  </Field>
                  <Field label="Tanggal lahir (opsional)">
                    <input className={inputClass(!editing)} type="date" name="birthday" value={editing ? draft.birthday : profile.birthday} onChange={updateDraft} readOnly={!editing} />
                  </Field>
                  <Field label="Jenis kelamin (opsional)">
                    <select className={inputClass(!editing)} name="gender" value={editing ? draft.gender : profile.gender} onChange={updateDraft} disabled={!editing}>
                      <option value="">Tidak ingin menyebutkan</option>
                      <option value="female">Perempuan</option>
                      <option value="male">Laki-laki</option>
                      <option value="other">Lainnya</option>
                    </select>
                  </Field>
                </div>
                {editing && (
                  <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                    <button type="button" onClick={cancelEditing} disabled={saving} className="min-h-11 rounded-xl border border-gray-200 px-5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50">Batalkan</button>
                    <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#14452B] px-5 text-xs font-semibold text-white hover:bg-[#113B24] disabled:cursor-wait disabled:opacity-60">
                      {saving ? 'Menyimpan...' : <><Check className="h-4 w-4" /> Simpan Perubahan</>}
                    </button>
                  </div>
                )}
              </form>
            </section>
          )}

          {activeTab === 'addresses' && (
            <section className="rounded-2xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#113B24]">Alamat Pengiriman</h2>
                  <p className="mt-1 text-xs text-gray-500">Alamat pengiriman tersimpan pada akun kamu.</p>
                </div>
                {!addressDraft && <button type="button" onClick={openNewAddress} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#14452B] px-4 text-xs font-semibold text-white hover:bg-[#113B24]"><Plus className="h-4 w-4" /> Tambah Alamat</button>}
              </div>

              {addressDraft && (
                <form onSubmit={handleAddressSubmit} className="mt-5 rounded-2xl border border-[#dce9df] bg-[#F7F9F6] p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#113B24]">{editingAddressId ? 'Edit Alamat' : 'Alamat Baru'}</h3>
                    <button type="button" onClick={() => setAddressDraft(null)} aria-label="Tutup formulir alamat" className="rounded-lg p-1.5 text-gray-500 hover:bg-white"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Nama penerima"><input className={inputClass()} value={addressDraft.receiverName} onChange={(event) => setAddressDraft({ ...addressDraft, receiverName: event.target.value })} required maxLength={100} autoComplete="name" /></Field>
                    <Field label="Nomor telepon"><input className={inputClass()} type="tel" value={addressDraft.phone} onChange={(event) => setAddressDraft({ ...addressDraft, phone: event.target.value })} required autoComplete="tel" /></Field>
                    <Field label="Provinsi"><input className={inputClass()} value={addressDraft.province} onChange={(event) => setAddressDraft({ ...addressDraft, province: event.target.value })} required /></Field>
                    <Field label="Kabupaten/Kota"><input className={inputClass()} value={addressDraft.regency} onChange={(event) => setAddressDraft({ ...addressDraft, regency: event.target.value })} required /></Field>
                    <Field label="Kecamatan"><input className={inputClass()} value={addressDraft.district} onChange={(event) => setAddressDraft({ ...addressDraft, district: event.target.value })} required /></Field>
                    <Field label="Desa/Kelurahan"><input className={inputClass()} value={addressDraft.village} onChange={(event) => setAddressDraft({ ...addressDraft, village: event.target.value })} required /></Field>
                    <Field label="Kode pos"><input className={inputClass()} inputMode="numeric" pattern="[0-9]{5}" maxLength={5} value={addressDraft.postalCode} onChange={(event) => setAddressDraft({ ...addressDraft, postalCode: event.target.value })} required /></Field>
                    <Field label="Alamat lengkap" className="sm:col-span-2"><textarea className={`${inputClass()} min-h-20 py-2.5`} rows="3" value={addressDraft.street} onChange={(event) => setAddressDraft({ ...addressDraft, street: event.target.value })} required maxLength={500} /></Field>
                    <Field label="Catatan alamat (opsional)" className="sm:col-span-2"><textarea className={`${inputClass()} min-h-16 py-2.5`} rows="2" value={addressDraft.note} onChange={(event) => setAddressDraft({ ...addressDraft, note: event.target.value })} maxLength={250} /></Field>
                  </div>
                  <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button type="button" onClick={() => setAddressDraft(null)} className="min-h-10 rounded-xl border border-gray-200 px-4 text-xs font-semibold text-gray-600 hover:bg-white">Batalkan</button>
                    <button type="submit" disabled={saving} className="min-h-10 rounded-xl bg-[#14452B] px-4 text-xs font-semibold text-white hover:bg-[#113B24] disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan Alamat'}</button>
                  </div>
                </form>
              )}

              <div className="mt-5 space-y-3">
                {visibleAddresses.length === 0 && <p className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">{isAuthenticated ? 'Belum ada alamat pengiriman.' : 'Masuk untuk melihat alamat tersimpan.'}</p>}
                {visibleAddresses.map((address) => (
                  <article key={address.id} className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-gray-900">{address.receiverName}</h3>
                          {address.isPrimary && <span className="rounded-full bg-[#EBF3EE] px-2.5 py-1 text-[10px] font-semibold text-[#14452B]">Alamat Utama</span>}
                        </div>
                        <p className="mt-1 text-xs text-gray-600">{address.phone}</p>
                        <p className="mt-2 text-xs leading-6 text-gray-600">{address.street}, {address.village}, {address.district}, {address.regency}, {address.province} {address.postalCode}</p>
                        {address.note && <p className="mt-1 text-[11px] text-gray-500">Catatan: {address.note}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2 sm:justify-end">
                        {!address.isPrimary && <button type="button" onClick={() => makePrimary(address.id)} className="min-h-9 rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-[#14452B] hover:bg-[#F3F7F4]">Jadikan Utama</button>}
                        <button type="button" onClick={() => openEditAddress(address)} className="min-h-9 rounded-lg border border-gray-200 px-3 text-[11px] font-semibold text-gray-700 hover:bg-gray-50">Edit</button>
                        <button type="button" onClick={() => removeAddress(address)} aria-label={`Hapus alamat ${address.receiverName}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'orders' && (
            <section className="rounded-2xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#113B24]">Riwayat Pesanan</h2>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">Riwayat transaksi dan status pembayaran dari backend.</p>
                </div>
                <span className="rounded-full bg-[#EBF3EE] px-2.5 py-1 text-[10px] font-semibold text-[#14452B]">Data akun</span>
              </div>
              <div className="scrollbar-none mt-5 flex gap-2 overflow-x-auto pb-2">
                {ORDER_FILTERS.map((filter) => (
                  <button key={filter.id} type="button" onClick={() => setOrderFilter(filter.id)} aria-pressed={orderFilter === filter.id} className={`shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition ${orderFilter === filter.id ? 'bg-[#14452B] text-white' : 'bg-[#F3F7F4] text-gray-600 hover:bg-[#EBF3EE]'}`}>
                    {filter.label}
                  </button>
                ))}
              </div>
              <div className="mt-2 space-y-3">
                {profileLoading && <p role="status" className="rounded-xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">Memuat riwayat pesanan...</p>}
                {filteredOrders.map((order) => {
                  const status = ORDER_STATUS[order.status]
                  const expanded = expandedOrderId === order.id
                  return (
                    <article key={order.id} className="rounded-2xl border border-gray-100 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                        <div>
                          <p className="text-xs font-bold text-gray-800">{order.id}</p>
                          <p className="mt-1 text-[11px] text-gray-500">{formatDate(order.date)}</p>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.className}`}>{status.label}</span>
                      </div>
                      <div className="mt-3 space-y-3">
                        {order.lines.map((line, index) => {
                          return (
                            <div key={`${order.id}-${index}`} className="flex min-w-0 items-center gap-3">
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F3F5F1]">
                                {line.image && <img src={line.image} alt="" className="h-full w-full object-cover" />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-xs font-semibold text-gray-800">{line.name}</p>
                                <p className="mt-1 text-[11px] text-gray-500">{line.quantity} produk · {formatCurrency(line.unitPrice)}{line.unit}</p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
                        <p className="text-xs text-gray-500">Total pembayaran <span className="ml-1 font-bold text-[#113B24]">{formatCurrency(order.total)}</span></p>
                        <button type="button" onClick={() => setExpandedOrderId(expanded ? null : order.id)} aria-expanded={expanded} className="min-h-9 rounded-lg border border-[#14452B]/20 px-3 text-[11px] font-semibold text-[#14452B] hover:bg-[#F3F7F4]">
                          {expanded ? 'Tutup Detail' : 'Lihat Detail'}
                        </button>
                      </div>
                      {expanded && <div className="mt-3 rounded-xl bg-[#F7F9F6] p-3 text-xs text-gray-600"><p>Metode pembayaran: {order.payment}</p><p className="mt-1">Status diambil dari transaksi backend.</p></div>}
                    </article>
                  )
                })}
                {!profileLoading && filteredOrders.length === 0 && <p className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">{isAuthenticated ? 'Belum ada pesanan pada kategori ini.' : 'Masuk untuk melihat riwayat pesanan.'}</p>}
              </div>
              <p className="mt-4 flex items-center gap-2 text-[11px] leading-relaxed text-gray-500"><Truck className="h-4 w-4 shrink-0" />Informasi pelacakan akan tersedia setelah terhubung dengan layanan pesanan dan logistik.</p>
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="space-y-5">
              <div className="rounded-2xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF3EE] text-[#14452B]"><ShieldCheck className="h-5 w-5" /></span>
                  <div>
                    <h2 className="text-lg font-bold text-[#113B24]">Keamanan Akun</h2>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">Pengubahan kata sandi memerlukan layanan autentikasi yang aman dan belum tersedia pada frontend ini.</p>
                  </div>
                </div>
                <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-3">
                  {[
                    { key: 'current', label: 'Kata sandi lama', autoComplete: 'current-password' },
                    { key: 'next', label: 'Kata sandi baru', autoComplete: 'new-password' },
                    { key: 'confirm', label: 'Konfirmasi kata sandi baru', autoComplete: 'new-password' },
                  ].map((field) => (
                    <Field key={field.key} label={field.label}>
                      <div className="relative">
                        <input className={`${inputClass()} pr-12`} type={showPasswords ? 'text' : 'password'} autoComplete={field.autoComplete} minLength={field.key === 'current' ? undefined : 8} required value={passwords[field.key]} onChange={(event) => setPasswords((current) => ({ ...current, [field.key]: event.target.value }))} />
                        {field.key === 'current' && (
                          <button type="button" onClick={() => setShowPasswords((current) => !current)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:text-[#14452B]" aria-label={showPasswords ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                            {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </Field>
                  ))}
                  <button type="submit" className="min-h-10 rounded-xl border border-[#14452B]/20 px-4 text-xs font-semibold text-[#14452B] hover:bg-[#F3F7F4]">Ubah Password</button>
                </form>
                <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#F7F9F6] p-3 text-[11px] leading-relaxed text-gray-600">
                  <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#28633d]" />
                  Kata sandi tidak disimpan di browser. Formulir ini hanya melakukan validasi dan tidak mengubah kredensial.
                </div>
              </div>

              <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="text-base font-bold text-gray-900">Keluar dari Akun</h2>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">Keluar akan menghapus cookie sesi autentikasi dari backend.</p>
                <button type="button" onClick={handleLogout} disabled={!isAuthenticated} className="mt-4 min-h-10 rounded-xl border border-red-200 px-4 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">
                  Keluar dari Akun
                </button>
              </div>

              <div className="rounded-2xl border border-[#e7ece7] bg-white p-5 sm:p-6">
                <p className="text-xs font-bold text-[#113B24]">Informasi privasi</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">Kredensial tidak disimpan oleh halaman profil ini. Pelajari <Link to="/kebijakan-privasi" className="font-semibold text-[#14452B] underline underline-offset-2">Kebijakan Privasi</Link>.</p>
              </div>
            </section>
          )}
        </div>
      </div>
      <div className="mt-5 text-center">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#28633d] hover:underline">Kembali ke beranda <ChevronRight className="h-3.5 w-3.5" /></Link>
      </div>
    </div>
  )
}
