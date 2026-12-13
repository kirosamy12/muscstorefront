import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../hooks/useWishlist'
import { useCartToast } from '../context/CartToastContext'

// ── Category image fallbacks ──────────────────────────────────────────────────
const CATEGORY_FALLBACKS = {
  'تلفزيونات':      'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80',
  'غسالات':         'https://images.unsplash.com/photo-1626806787461-102c1a7f1b34?w=600&q=80',
  'ثلاجات':         'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600&q=80',
  'تكييفات':        'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80',
  'بوتجازات':       'https://images.unsplash.com/photo-1556909212-d5b604d0c90b?w=600&q=80',
  'أطقم صحي':       'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80',
  'خلاطات وشاور':   'https://images.unsplash.com/photo-1620626011761-996317702782?w=600&q=80',
  'أحواض':          'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80',
  'default':        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80',
}

export function getImgFallback(category) {
  if (!category) return CATEGORY_FALLBACKS.default
  const key = Object.keys(CATEGORY_FALLBACKS).find(k => (category || '').includes(k))
  return key ? CATEGORY_FALLBACKS[key] : CATEGORY_FALLBACKS.default
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-3xl p-3 border border-gray-100 animate-pulse">
      <div className="h-64 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200" />
      <div className="mt-4 px-2 pb-2 space-y-2">
        <div className="h-2.5 w-16 bg-gray-100 rounded" />
        <div className="h-3 w-28 bg-gray-200 rounded" />
        <div className="h-4 w-20 bg-gray-100 rounded mt-1" />
      </div>
    </div>
  )
}

// ── Icons ─────────────────────────────────────────────────────────────────────
const HeartIcon = ({ filled }) => (
  <svg className="w-4 h-4" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </svg>
)

const CartIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </svg>
)

// ── Main Card ─────────────────────────────────────────────────────────────────
export default function ProductCard({ product, showBuyBtn = false }) {
  const { id, slug, image, alt, discount, category, name, price, oldPrice, discountPct, stock } = product
  const [added,     setAdded]     = useState(false)
  const [imgError,  setImgError]  = useState(false)
  const navigate   = useNavigate()
  const { addItem } = useCart()
  const { show: showToast } = useCartToast()
  const { toggle: toggleWishlist } = useWishlist(product)
  const [liked, setLiked] = useState(!!product.isInWishlist)

  const displayImg = (!imgError && image) ? image : getImgFallback(category)
  const isOutOfStock = stock === 0

  const handleAddToCart = (e) => {
    e.stopPropagation()
    if (isOutOfStock) return
    addItem(product)
    showToast(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const handleLike = async (e) => {
    e.stopPropagation()
    const next = await toggleWishlist(liked)
    if (typeof next === 'boolean') setLiked(next)
  }

  const fmtPrice = (v) => `${Number(v || 0).toLocaleString('ar-EG')} جنيه`
  const pct = discountPct || (oldPrice && price ? Math.round((1 - Number(price) / Number(oldPrice)) * 100) : null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/product/${encodeURIComponent(slug || id)}`)}
      className="group bg-white rounded-3xl p-3 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 flex flex-col cursor-pointer select-none"
    >
      {/* ── Image ─────────────────────────────────────────────────────────── */}
      <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden bg-gray-50">
        <motion.img
          src={displayImg}
          alt={alt || name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />

        {/* Gradient overlay bottom */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white text-neutral-700 text-xs font-black px-3 py-1.5 rounded-full shadow border border-gray-200">
              نفذ المخزون
            </span>
          </div>
        )}

        {/* Discount badge */}
        {pct > 0 && (
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 250 }}
            className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow"
          >
            -{pct}%
          </motion.span>
        )}

        {/* Wishlist */}
        <motion.button
          aria-label="أضف للمفضلة"
          onClick={handleLike}
          whileTap={{ scale: 0.75 }}
          whileHover={{ scale: 1.15 }}
          className={`absolute top-3 left-3 w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all shadow-sm ${
            liked ? 'bg-red-50 text-red-500 border border-red-200' : 'bg-white/85 text-neutral-500 border border-white/60'
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={liked ? 'filled' : 'empty'}
              initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}
              transition={{ type: 'spring', stiffness: 350, damping: 15 }}
            >
              <HeartIcon filled={liked} />
            </motion.span>
          </AnimatePresence>
        </motion.button>

        {/* Buy button */}
        {showBuyBtn && !isOutOfStock && (
          <div className="absolute bottom-3 inset-x-3">
            <motion.button
              onClick={handleAddToCart}
              whileTap={{ scale: 0.96 }}
              className="w-full bg-white/95 backdrop-blur-sm text-neutral-950 font-bold py-2 px-4 rounded-full shadow-lg flex items-center justify-between text-xs hover:bg-white transition-colors border border-white/80"
            >
              <motion.span
                className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0"
                animate={added ? { backgroundColor: '#16a34a', rotate: 360 } : { backgroundColor: '#18191d', rotate: 0 }}
                transition={{ duration: 0.35 }}
              >
                <CartIcon />
              </motion.span>
              <AnimatePresence mode="wait">
                {added
                  ? <motion.span key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-green-600 font-black">✓ تمت الإضافة</motion.span>
                  : <motion.span key="buy" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>اشتري الآن</motion.span>
                }
              </AnimatePresence>
            </motion.button>
          </div>
        )}
      </div>

      {/* ── Info ──────────────────────────────────────────────────────────── */}
      <div className="mt-3.5 px-1.5 pb-1 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10px] text-gray-400 font-medium mb-0.5">{category}</p>
          <h4 className="text-xs font-bold text-neutral-800 leading-tight line-clamp-2">{name}</h4>
        </div>
        <div className="flex items-end justify-between gap-2 mt-2">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-black text-neutral-900">{fmtPrice(price)}</p>
            {oldPrice && Number(oldPrice) > Number(price) && (
              <p className="text-[10px] text-gray-400 line-through">{fmtPrice(oldPrice)}</p>
            )}
          </div>
          {/* Quick cart icon always visible */}
          {!showBuyBtn && !isOutOfStock && (
            <motion.button
              onClick={handleAddToCart}
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.1 }}
              className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center shrink-0 shadow-sm hover:bg-black transition-colors"
              title="أضف للسلة"
            >
              <AnimatePresence mode="wait">
                {added
                  ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-[10px]">✓</motion.span>
                  : <motion.span key="cart" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><CartIcon /></motion.span>
                }
              </AnimatePresence>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
