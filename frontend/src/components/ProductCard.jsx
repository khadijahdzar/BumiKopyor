import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Heart, Star, ShoppingCart, MapPin } from 'lucide-react'
import formatCurrency from '../utils/formatCurrency'

const badgeStyles = {
  green: 'bg-[#EBF3EE] text-[#14452B]',
  cyan: 'bg-cyan-50 text-cyan-800',
  amber: 'bg-amber-50 text-amber-800',
  teal: 'bg-teal-50 text-teal-800',
  orange: 'bg-orange-50 text-orange-800',
  white: 'bg-white/90 text-gray-700 border border-gray-200',
}

export default function ProductCard({ product, index = 0, onAddToCart }) {
  const {
    id,
    name,
    description,
    price,
    priceLabel,
    unit,
    unitDetail,
    rating,
    reviews,
    badges = [],
    farmer,
    location,
    stockStatus,
    imageLabel,
    image,
  } = product

  return (
    <motion.article
      initial={{ opacity: 0, y: 36, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.4), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_4px_24px_rgba(17,59,36,0.04)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#eef2eb] to-[#dce9df]">
        <Link to={`/produk/${id}`} className="absolute inset-0 overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = 'none'
                event.currentTarget.nextElementSibling?.classList.remove('hidden')
              }}
            />
          ) : null}
          <div className={`flex h-full w-full items-center justify-center p-6 text-center text-sm font-medium text-gray-500 ${image ? 'hidden' : ''}`}>
            {imageLabel || name}
          </div>
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {badges.map((b) => (
            <span
              key={b.label}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${badgeStyles[b.variant] || badgeStyles.green}`}
            >
              {b.label}
            </span>
          ))}
        </div>
        {/* BACKEND TODO:
            Connect wishlist state to the signed-in user's wishlist API before enabling this control.
        */}
        <button
          type="button"
          disabled
          title="Wishlist belum tersedia"
          className="absolute right-3 top-3 flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full bg-white/90 text-gray-400 opacity-50 shadow-sm"
          aria-label={`Wishlist ${name} belum tersedia`}
        >
          <Heart className="h-4 w-4" />
        </button>
        {stockStatus === 'preorder' && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#113B24]/90 px-2.5 py-1 text-[10px] font-bold text-white">
            Pre-Order
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-1 text-xs text-gray-500">
          <Star className="h-3.5 w-3.5 fill-[#d89536] text-[#d89536]" />
          <span className="font-semibold text-gray-800">{rating}</span>
          <span>({reviews})</span>
        </div>

        <Link to={`/produk/${id}`}>
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[#111827] hover:text-[#14452B]">{name}</h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500">{description}</p>

        <div className="mt-3 flex items-center gap-1 text-[11px] text-gray-500">
          <MapPin className="h-3 w-3 shrink-0 text-[#14452B]" />
          <span className="truncate">
            {farmer} · {location}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-lg font-bold tracking-tight text-[#113B24]">{formatCurrency(price)}</p>
            <p className="text-[11px] text-gray-500">
              {priceLabel || unitDetail} {unit}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onAddToCart?.(product)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#65a30d] text-white shadow-md transition hover:bg-[#4d7c0f]"
            aria-label={`Tambah ${name} ke keranjang`}
          >
            <ShoppingCart className="h-4.5 w-4.5" />
          </motion.button>
        </div>
      </div>
    </motion.article>
  )
}
