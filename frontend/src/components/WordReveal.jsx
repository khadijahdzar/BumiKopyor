import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Judul muncul per kata (GSAP + ScrollTrigger).
 * Teks SELALU terlihat — animasi hanya memperhalus, tidak hide konten.
 */
export default function WordReveal({
  text,
  as: Tag = 'h1',
  className = '',
  wordClassName = '',
  start = 'top 92%',
  stagger = 0.05,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const words = el.querySelectorAll('[data-word]')
    if (!words.length) return

    // Mulai dari terlihat (hindari white screen jika ScrollTrigger/Lenis gagal)
    gsap.set(words, { yPercent: 0, opacity: 1, rotateX: 0 })

    // Animasi halus dari sedikit di bawah — hanya jika elemen masuk viewport
    const tween = gsap.fromTo(
      words,
      { yPercent: 35, opacity: 0.35 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.7,
        ease: 'power3.out',
        stagger,
        immediateRender: false,
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
          toggleActions: 'play none none none',
        },
      },
    )

    // Paksa tampil penuh bila setelah 600ms masih redup
    const fallback = window.setTimeout(() => {
      gsap.set(words, { yPercent: 0, opacity: 1, rotateX: 0, clearProps: 'transform' })
    }, 600)

    ScrollTrigger.refresh()

    return () => {
      window.clearTimeout(fallback)
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(words, { clearProps: 'all' })
    }
  }, [text, start, stagger])

  const parts = String(text ?? '').split(' ')

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {parts.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.12em]">
          <span
            data-word
            className={`inline-block will-change-transform ${wordClassName}`}
            style={{ opacity: 1, transform: 'none' }}
          >
            {word}
            {i < parts.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  )
}
