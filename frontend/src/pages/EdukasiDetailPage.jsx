// frontend/src/pages/EdukasiDetailPage.jsx
import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Clock, BookOpen } from 'lucide-react'

const API_BASE_URL = 'http://localhost:5263'

export default function EdukasiDetailPage() {
  const { id } = useParams()

  const [article, setArticle] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let isActive = true

    const loadArticle = async () => {
      setIsLoading(true)
      setError('')
      setNotFound(false)
      setArticle(null)

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/education/${id}`,
          {
            method: 'GET',
          }
        )

        const data = await response.json().catch(() => null)

        if (response.status === 404) {
          if (isActive) {
            setNotFound(true)
          }

          return
        }

        if (!response.ok) {
          throw new Error(
            data?.message || 'Gagal mengambil detail artikel.'
          )
        }

        if (isActive) {
          setArticle(data)
        }
      } catch (error) {
        if (isActive) {
          setError(
            error.message || 'Terjadi kesalahan saat mengambil artikel.'
          )
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadArticle()

    return () => {
      isActive = false
    }
  }, [id])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center text-sm text-gray-500">
        Mengambil artikel...
      </div>
    )
  }

  if (notFound) {
    return <Navigate to="/edukasi" replace />
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <Link
          to="/edukasi"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#14452B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Edukasi
        </Link>

        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      </div>
    )
  }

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
          <span className="rounded-full bg-[#EBF3EE] px-2.5 py-1 text-[#14452B]">
            {article.tag}
          </span>

          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {article.read}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#113B24] sm:text-3xl">
          {article.title}
        </h1>

        <p className="mt-3 text-sm text-gray-500">
          {article.excerpt}
        </p>

        {article.image && (
          <img
            src={article.image}
            alt={article.title}
            className="mt-7 max-h-[420px] w-full rounded-3xl object-cover"
          />
        )}

        <div className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="prose prose-sm max-w-none text-gray-700">
            {article.content.split('\n\n').map((para, i) => (
              <p
                key={i}
                className="mb-4 leading-relaxed whitespace-pre-line last:mb-0"
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-10 flex items-start gap-4 rounded-3xl border border-dashed border-[#14452B]/25 bg-[#EBF3EE]/50 p-5">
          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#14452B]" />

          <div>
            <h3 className="text-sm font-bold text-[#113B24]">
              Ingin belajar lebih banyak?
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-gray-600">
              Kembali ke halaman Edukasi untuk membaca artikel lainnya seputar kopyor dan ekosistemnya.
            </p>
          </div>
        </div>
      </motion.article>
    </div>
  )
}
