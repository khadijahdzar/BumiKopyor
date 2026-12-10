import { useParams, Link, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Clock, BookOpen } from 'lucide-react'

const articles = [
  {
    id: 1,
    title: 'Cara Membedakan Kopyor Asli vs Biasa',
    tag: 'Dasar',
    read: '5 menit',
    excerpt: 'Tanda fisik, suara, dan tekstur daging yang membedakan kelapa kopyor premium.',
    content: `Kelapa kopyor memiliki ciri khas yang jelas dibanding kelapa biasa.\n\n1. Suara saat digoyang\nKopyor menghasilkan suara yang lebih "berat" dan sedikit berisik karena dagingnya sudah terlepas dari tempurung dan mengapung di dalam air.\n\n2. Tekstur daging\nDaging kopyor lembut, berserabut, dan mudah hancur. Tidak kenyal seperti kelapa biasa.\n\n3. Warna & penampilan\nDaging berwarna putih susu hingga agak transparan, sering terlihat "berbulu" halus.\n\n4. Rasa\nLebih manis natural dan memiliki aroma khas yang lebih harum.\n\nTips praktis: minta penjual untuk mengocok buah di depan Anda. Jika terdengar seperti ada "pasir" atau "serbuk" di dalam, kemungkinan besar itu kopyor asli.`,
  },
  {
    id: 2,
    title: 'Rantai Dingin: Menjaga Kesegaran sampai Pembeli',
    tag: 'Logistik',
    read: '7 menit',
    excerpt: 'Praktik penanganan pasca panen agar kopyor tetap premium saat sampai di meja.',
    content: `Kesegaran kopyor sangat bergantung pada penanganan setelah panen.\n\nLangkah penting:\n- Panen pagi hari saat suhu masih rendah\n- Simpan di tempat teduh, hindari paparan matahari langsung\n- Gunakan box berinsulasi untuk pengiriman jarak jauh\n- Target suhu penyimpanan ideal 10–15°C untuk kopyor segar\n- Untuk daging beku, jaga suhu -18°C secara konsisten\n\nRantai dingin yang baik membuat tekstur dan rasa tetap premium sampai ke tangan pembeli.`,
  },
  {
    id: 3,
    title: 'Budidaya Kopyor: Varietas & Perawatan',
    tag: 'Budidaya',
    read: '10 menit',
    excerpt: 'Pengenalan varietas lokal Pati dan tips merawat pohon agar panen stabil.',
    content: `Pati dikenal sebagai salah satu sentra kopyor terbaik di Indonesia.\n\nVarietas yang sering dijumpai:\n- Kopyor Genjah\n- Kopyor Wulung (kulit kemerahan)\n- Kopyor Hijau lokal\n\nPerawatan dasar:\n- Jarak tanam ideal 8–9 meter\n- Pemupukan organik rutin\n- Pengendalian hama secara terpadu\n- Penyiraman cukup di musim kemarau\n\nPohon kopyor mulai produktif sekitar 4–6 tahun setelah tanam, tergantung varietas dan perawatan.`,
  },
  {
    id: 4,
    title: 'Peluang Usaha Olahan Kopyor untuk UMKM',
    tag: 'Bisnis',
    read: '8 menit',
    excerpt: 'Ide produk, margin, dan tips memulai usaha es kopyor atau VCO skala kecil.',
    content: `Olahan kopyor memiliki potensi pasar yang baik, terutama di kota besar.\n\nIde produk yang populer:\n- Es kopyor botolan / cup\n- Daging kopyor beku vakum\n- VCO (Virgin Coconut Oil)\n- Selai / selai kopyor\n- Bahan baku untuk dessert & pastry\n\nTips memulai:\n- Mulai dari skala kecil dengan modal terbatas\n- Fokus pada kualitas dan konsistensi rasa\n- Manfaatkan media sosial untuk pemasaran\n- Jalin kerja sama dengan petani mitra agar supply stabil\n\nMargin untuk produk olahan biasanya lebih tinggi dibanding menjual buah utuh.`,
  },
]

export default function EdukasiDetailPage() {
  const { id } = useParams()
  const article = articles.find((a) => String(a.id) === String(id))

  if (!article) {
    return <Navigate to="/edukasi" replace />
  }

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 md:px-8 md:pt-8">
      <Link
        to="/edukasi"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#14452B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Edukasi
      </Link>

      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500">
          <span className="rounded-full bg-[#EBF3EE] px-2.5 py-1 text-[#14452B]">{article.tag}</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {article.read}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
          {article.title}
        </h1>

        <p className="mt-3 text-sm text-gray-500">{article.excerpt}</p>

        <div className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="prose prose-sm max-w-none text-gray-700">
            {article.content.split('\n\n').map((para, i) => (
              <p key={i} className="mb-4 leading-relaxed whitespace-pre-line last:mb-0">
                {para}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-10 flex items-start gap-4 rounded-3xl border border-dashed border-[#14452B]/25 bg-[#EBF3EE]/50 p-5">
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#14452B]" />
          <div>
            <h3 className="text-sm font-bold text-[#113B24]">Ingin belajar lebih banyak?</h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-600">
              Kembali ke halaman Edukasi untuk membaca artikel lainnya seputar kopyor dan ekosistemnya.
            </p>
          </div>
        </div>
      </motion.article>
    </div>
  )
}
