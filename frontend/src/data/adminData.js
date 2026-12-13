// frontend/src/data/adminData.js
// BACKEND TODO:
// Retrieve orders, payment state, fulfillment state, carrier, and tracking data from the authorized order API.
export const dashboardOrders = [
  {
    id: '#BK-2612-089',
    date: '10 Des 2026, 09:12',
    buyer: 'Kadai Es Kopyor Nusantara',
    destination: 'Jakarta Selatan',
    item: '10× Kelapa Kopyor Grade A',
    total: 650000,
    courier: 'Paket Dingin',
    status: 'Perlu Dikemas',
  },
  {
    id: '#BK-2612-088',
    date: '10 Des 2026, 08:45',
    buyer: 'Nadia Kusuma',
    destination: 'Bandung',
    item: '2× Daging Kopyor Beku 500g',
    total: 196000,
    courier: 'Cold Express',
    status: 'Dikirim',
  },
  {
    id: '#BK-2612-087',
    date: '09 Des 2026, 16:20',
    buyer: 'Galeria Artisan Semarang',
    destination: 'Semarang',
    item: '3× Horeca Pack 2kg',
    total: 1080000,
    courier: 'Armada Pati',
    status: 'Selesai',
  },
  {
    id: '#BK-2612-086',
    date: '09 Des 2026, 14:02',
    buyer: 'Budi Santoso',
    destination: 'Surabaya',
    item: '4× Es Kopyor Cocopandan + 1× VCO',
    total: 187000,
    courier: 'Paket Dingin',
    status: 'Menunggu Bayar',
  },
  {
    id: '#BK-2612-085',
    date: '09 Des 2026, 11:38',
    buyer: 'Dapur Kue Tradisional Yogya',
    destination: 'Yogyakarta',
    item: '6× Kelapa Kopyor Segar Grade A',
    total: 390000,
    courier: 'Cold Express',
    status: 'Perlu Dikemas',
  },
]

// BACKEND TODO:
// Retrieve pending partner applications and authorized identity, land, tree, photo, and coordinate records from the partner API.
export const partnerApplications = [
  {
    id: 'partner-1',
    name: 'Pak Slamet Riyadi',
    farm: 'Kebun Kopyor Dukuhseti',
    location: 'Dukuhseti, Kab. Pati',
    land: '0,4 Hektar',
    trees: '120 Pohon Kopyor',
    registered: '09 Des 2026',
    image: '/assets/budidaya-kopyor.jpeg',
    documents: ['KTP Terunggah', 'Surat Lahan Lengkap', 'Foto Kebun & Koordinat'],
    status: 'Menunggu Verifikasi',
  },
  {
    id: 'partner-2',
    name: 'Ibu Dewi Lestari',
    farm: 'Sentra Kopyor Tayu',
    location: 'Tayu, Kab. Pati',
    land: '0,8 Hektar',
    trees: '75 Pohon Kopyor Wulung',
    registered: '08 Des 2026',
    image: '/assets/kelapa-kopyor-segar.jpeg',
    documents: ['KTP Terunggah', 'Surat Lahan Lengkap', 'Foto Kebun & Koordinat'],
    status: 'Menunggu Verifikasi',
  },
  {
    id: 'partner-3',
    name: 'Mas Arif Budiman',
    farm: 'Kebun Genjah Margoyoso',
    location: 'Margoyoso, Kab. Pati',
    land: '2,1 Hektar',
    trees: '180 Pohon Kopyor Genjah',
    registered: '07 Des 2026',
    image: '/assets/hero-section.jpeg',
    documents: ['KTP Terunggah', 'Surat Lahan Lengkap', 'Foto Kebun & Koordinat'],
    status: 'Menunggu Verifikasi',
  },
]

// BACKEND TODO:
// Retrieve CMS articles, publication state, authors, thumbnails, and reader analytics from the authorized education API.
export const educationArticles = [
  {
    id: 1,
    category: 'Pascapanen',
    title: 'Mengenal Ciri Kelapa Kopyor Asli dengan Uji Akustik',
    description: 'Panduan mengenali kopyor murni dari suara, tekstur, dan karakter daging buah.',
    readers: '2,4rb dibaca',
    author: 'Tim BumiKopyor',
    date: 'Update 08 Des 2026',
    status: 'Terbit',
    image: '/assets/cara-bedakan-kopyor-asli-biasa.jpeg',
  },
  {
    id: 2,
    category: 'Kultur Jaringan',
    title: 'Teknik Aklimatisasi Bibit Kopyor Kultur Embri',
    description: 'Tahapan adaptasi bibit kopyor agar siap tumbuh setelah proses kultur jaringan.',
    readers: '1,9rb dibaca',
    author: 'Tim BumiKopyor',
    date: 'Update 05 Des 2026',
    status: 'Terbit',
    image: '/assets/budidaya-kopyor.jpeg',
  },
  {
    id: 3,
    category: 'Bisnis UMKM',
    title: 'Nilai Tambah Pengolahan Minyak VCO dari Daging Kopyor',
    description: 'Inspirasi pengolahan daging kopyor menjadi produk bernilai tambah untuk UMKM.',
    readers: 'Dalam terbit',
    author: 'Tim BumiKopyor',
    date: 'Disimpan 09 Des 2026',
    status: 'Draft',
    image: '/assets/vco.jpeg',
  },
]
