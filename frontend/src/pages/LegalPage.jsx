import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ChevronRight, FileText } from 'lucide-react'

const termsSections = [
  {
    title: 'Pendahuluan',
    paragraphs: [
      'BumiKopyor adalah platform yang mempertemukan pengguna dengan produk kelapa kopyor, produk olahan, serta mitra yang terkait dengan pemenuhan pesanan.',
      'Ketentuan ini menjelaskan penggunaan layanan, interaksi pengguna dengan mitra, dan proses transaksi melalui platform. Dengan mengakses atau menggunakan layanan, pengguna menyatakan telah membaca dan memahami ketentuan ini.',
    ],
  },
  {
    title: 'Pendaftaran Akun',
    paragraphs: [
      'Pengguna dapat diminta membuat akun untuk menggunakan fitur tertentu. Informasi pendaftaran harus benar, terkini, dan tidak menyesatkan.',
      'Pengguna bertanggung jawab menjaga kerahasiaan akses akun serta memberitahukan kepada BumiKopyor apabila mengetahui penggunaan akun tanpa izin. Aktivitas yang dilakukan melalui akun dianggap berasal dari pemilik akun sampai terdapat pemberitahuan yang dapat ditindaklanjuti.',
    ],
  },
  {
    title: 'Informasi Produk',
    paragraphs: [
      'Informasi, foto, harga, dan ketersediaan produk ditampilkan berdasarkan informasi yang tersedia dari pengelola atau mitra dan dapat berubah. Pemesanan bergantung pada konfirmasi ketersediaan.',
      'Produk pertanian dapat memiliki perbedaan alami pada ukuran, bentuk, warna, tekstur, rasa, dan hasil panen. Keterangan kualitas dan kondisi produk merupakan gambaran berdasarkan informasi yang tersedia dan tidak menghilangkan variasi alami tersebut.',
    ],
  },
  {
    title: 'Pemesanan dan Pembayaran',
    paragraphs: [
      'Pesanan dicatat setelah pengguna mengirimkan permintaan pemesanan. Pesanan dapat memerlukan konfirmasi ketersediaan, alamat, biaya pengiriman, dan rincian pembayaran sebelum diproses.',
      'Metode pembayaran yang tersedia akan ditampilkan pada saat transaksi. Pembayaran online dapat disediakan melalui Midtrans apabila integrasi dan metode terkait telah diaktifkan. Pembayaran COD hanya berlaku jika secara khusus tersedia dan terkonfirmasi untuk pesanan tersebut.',
      'Permintaan pembatalan dapat diajukan melalui kanal layanan yang tersedia. Persetujuan dan penanganannya bergantung pada status pesanan, proses pembayaran, dan kesiapan pengiriman.',
    ],
  },
  {
    title: 'Pengiriman dan Penyerahan',
    paragraphs: [
      'Pengguna perlu mengisi alamat dan kontak penerima dengan benar. Estimasi pengiriman, cakupan layanan, dan biaya dapat berbeda menurut lokasi, mitra logistik, serta jenis produk.',
      'Produk segar atau beku dapat memerlukan penanganan dan metode pengiriman khusus. Ketersediaan rantai dingin dan estimasi waktu harus dikonfirmasi untuk masing-masing pesanan; informasi pada halaman ini bukan jaminan waktu tiba.',
    ],
  },
  {
    title: 'Pengembalian dan Keluhan',
    paragraphs: [
      'Jika terdapat masalah pada pesanan, pengguna diharapkan menghubungi layanan BumiKopyor sesegera mungkin dengan nomor pesanan dan keterangan yang relevan. Foto kondisi produk atau kemasan dapat membantu proses pemeriksaan.',
      'Keluhan akan ditinjau berdasarkan kondisi produk, bukti yang tersedia, waktu pelaporan, serta informasi dari mitra dan penyedia pengiriman. Langkah penyelesaian akan dikomunikasikan setelah pemeriksaan; pengajuan keluhan tidak otomatis menjamin penggantian atau pengembalian dana.',
    ],
  },
  {
    title: 'Tanggung Jawab Pengguna',
    paragraphs: [
      'Pengguna wajib menggunakan platform secara wajar, memberikan informasi yang akurat, mematuhi ketentuan yang berlaku, dan tidak mengganggu layanan atau hak pengguna lain.',
      'Pengguna tidak boleh menggunakan platform untuk tindakan melawan hukum, penipuan, penyalahgunaan akun, atau menyebarkan informasi yang menyesatkan.',
    ],
  },
  {
    title: 'Perubahan Ketentuan',
    paragraphs: [
      'Ketentuan dapat diperbarui untuk mencerminkan perubahan layanan atau kebutuhan operasional. Versi terbaru akan tersedia pada halaman ini beserta tanggal pembaruannya. Pengguna dianjurkan meninjau halaman ini secara berkala.',
    ],
  },
  {
    title: 'Kontak',
    paragraphs: [
      'Untuk pertanyaan atau keluhan mengenai layanan, hubungi BumiKopyor melalui email GotoWin@bumikopyor.id atau telepon/WhatsApp +62 821-3400-8512.',
    ],
  },
]

const privacySections = [
  {
    title: 'Informasi yang Dikumpulkan',
    paragraphs: [
      'Bergantung pada fitur yang digunakan, informasi dapat mencakup identitas akun seperti nama dan alamat email, informasi kontak seperti nomor telepon, alamat pengiriman, rincian pesanan, serta informasi aktivitas yang diperlukan untuk menjalankan dan menjaga fungsi platform.',
      'Informasi yang diminta dapat berbeda menurut proses yang sedang dilakukan. Pengguna sebaiknya tidak mengirimkan informasi yang tidak diperlukan melalui formulir atau kanal layanan.',
    ],
  },
  {
    title: 'Penggunaan Informasi',
    paragraphs: [
      'Informasi dapat digunakan untuk mengelola akun, menerima dan memproses pesanan, mengatur pengiriman produk, menanggapi pertanyaan pelanggan, meningkatkan kualitas platform, serta membantu menjaga keamanan transaksi dan layanan.',
    ],
  },
  {
    title: 'Informasi Pembayaran',
    paragraphs: [
      'Pembayaran online dapat diproses oleh penyedia pembayaran seperti Midtrans apabila metode tersebut tersedia. Penanganan data pembayaran oleh penyedia mengikuti ketentuan penyedia yang bersangkutan.',
      'Halaman ini tidak menyatakan bahwa BumiKopyor menyimpan nomor kartu atau kredensial pembayaran. Informasi yang benar-benar diproses bergantung pada metode dan integrasi yang diterapkan saat transaksi.',
    ],
  },
  {
    title: 'Pembagian Informasi',
    paragraphs: [
      'Informasi yang relevan dapat dibagikan secara terbatas kepada penyedia logistik untuk pengiriman, penyedia pembayaran untuk pemrosesan transaksi, mitra yang membantu pemenuhan pesanan, atau pihak berwenang apabila diwajibkan berdasarkan hukum.',
      'Pembagian dilakukan sesuai kebutuhan layanan yang digunakan. Praktik dan pihak penerima yang berlaku perlu disesuaikan dengan integrasi operasional yang benar-benar diterapkan.',
    ],
  },
  {
    title: 'Keamanan Data',
    paragraphs: [
      'BumiKopyor berupaya menangani informasi secara hati-hati dan membatasi penggunaannya sesuai kebutuhan layanan. Tidak ada metode penyimpanan atau transmisi elektronik yang dapat dijamin sepenuhnya aman; pengendalian teknis dan operasional yang diterapkan perlu dijelaskan sesuai implementasi sebenarnya.',
    ],
  },
  {
    title: 'Cookies',
    paragraphs: [
      'Aplikasi dapat menggunakan cookies atau penyimpanan lokal apabila diperlukan untuk fungsi layanan, misalnya menjaga preferensi atau sesi. Penggunaan aktual, jenis, dan tujuan teknologi tersebut perlu disesuaikan dengan implementasi platform. Halaman ini tidak menyatakan adanya teknologi pelacakan tertentu.',
    ],
  },
  {
    title: 'Hak Pengguna',
    paragraphs: [
      'Pengguna dapat mengajukan permintaan untuk melihat, memperbaiki, atau menghapus informasi pribadi serta menyampaikan pertanyaan mengenai penggunaannya, dengan tetap memperhatikan kewajiban penyimpanan dan ketentuan yang berlaku. Permintaan dapat disampaikan melalui kontak yang tercantum di halaman ini.',
    ],
  },
  {
    title: 'Penyimpanan dan Penghapusan Data',
    paragraphs: [
      'Informasi disimpan selama diperlukan untuk tujuan layanan, penyelesaian transaksi, dan pemenuhan kewajiban yang berlaku. Jangka waktu retensi dan prosedur penghapusan harus mengikuti praktik operasional yang benar-benar diterapkan.',
    ],
  },
  {
    title: 'Pembaruan Kebijakan Privasi',
    paragraphs: [
      'Kebijakan ini dapat diperbarui seiring perubahan layanan atau praktik pengolahan informasi. Versi terbaru dan tanggal pembaruan akan ditampilkan pada halaman ini. Pengguna dianjurkan memeriksa kebijakan secara berkala.',
    ],
  },
  {
    title: 'Hubungi Kami',
    paragraphs: [
      'Untuk pertanyaan atau permintaan terkait privasi, hubungi BumiKopyor melalui email GotoWin@bumikopyor.id atau telepon/WhatsApp +62 821-3400-8512.',
    ],
  },
]

export default function LegalPage() {
  const isPrivacy = useLocation().pathname === '/kebijakan-privasi'
  const title = isPrivacy ? 'Kebijakan Privasi' : 'Syarat & Ketentuan'
  const description = isPrivacy
    ? 'BumiKopyor menghargai privasi pengguna. Halaman ini menjelaskan bagaimana informasi pengguna dikumpulkan, digunakan, disimpan, dan dilindungi dalam penggunaan layanan.'
    : 'Ketentuan penggunaan layanan BumiKopyor untuk memastikan transaksi dan interaksi antara pengguna, mitra, dan pengelola berjalan dengan jelas dan transparan.'
  const sections = isPrivacy ? privacySections : termsSections

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 md:px-8 md:pt-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-gray-500">
        <Link to="/" className="hover:text-[#14452B]">Beranda</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span aria-current="page" className="font-medium text-[#14452B]">{title}</span>
      </nav>

      <header className="rounded-3xl border border-[#e7ece7] bg-white p-5 shadow-sm sm:p-8 lg:p-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#28633d] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke beranda
        </Link>
        <div className="mt-5 flex items-start gap-3">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EBF3EE] text-[#14452B] sm:flex">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#28633d]">Informasi Layanan</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">{title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-600">{description}</p>
            <p className="mt-3 text-xs text-gray-500">Diperbarui: 11 Desember 2026</p>
          </div>
        </div>
        <div role="note" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          Dokumen ini merupakan draf awal untuk informasi pengguna. Tinjau dan sesuaikan dengan praktik layanan yang sebenarnya sebelum dipublikasikan sebagai dokumen resmi.
        </div>
      </header>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-[#e7ece7] bg-white p-4 sm:p-5 lg:sticky lg:top-24">
          <h2 className="text-sm font-bold text-[#113B24]">Daftar Isi</h2>
          <nav aria-label="Daftar isi" className="mt-3 grid gap-1">
            {sections.map((section, index) => (
              <a key={section.title} href={`#legal-section-${index}`} className="rounded-lg px-2.5 py-2 text-xs leading-relaxed text-gray-600 transition hover:bg-[#F3F7F4] hover:text-[#14452B]">
                {index + 1}. {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 rounded-2xl border border-[#e7ece7] bg-white p-5 sm:p-8 lg:p-10">
          <div className="divide-y divide-gray-100">
            {sections.map((section, index) => (
              <section key={section.title} id={`legal-section-${index}`} className="scroll-mt-24 py-5 first:pt-0 last:pb-0">
                <h2 className="text-lg font-bold text-[#113B24]">{index + 1}. {section.title}</h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-gray-600">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
          </div>
          <div className="mt-8 border-t border-gray-100 pt-5 text-xs leading-relaxed text-gray-500">
            Lihat juga <Link to={isPrivacy ? '/syarat-ketentuan' : '/kebijakan-privasi'} className="font-semibold text-[#14452B] underline underline-offset-2">{isPrivacy ? 'Syarat & Ketentuan' : 'Kebijakan Privasi'}</Link>.
          </div>
        </article>
      </div>
    </div>
  )
}
