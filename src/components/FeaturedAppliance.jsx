import { motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useCartToast } from '../context/CartToastContext'
import api, { mapProduct } from '../lib/api'
import { getImgFallback } from './ProductCard'

// ── Category fallback images ──────────────────────────────────────────────────
const CAT_IMAGES = {
  'تلفزيونات':  'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=900&q=80',
  'غسالات':     'https://images.unsplash.com/photo-1626806787461-102c1a7f1b34?w=900&q=80',
  'ثلاجات':     'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=900&q=80',
  'تكييفات':    'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=900&q=80',
  'بوتجازات':   'https://images.unsplash.com/photo-1556909212-d5b604d0c90b?w=900&q=80',
  'default':    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80',
}

function getCatImage(category = '') {
  const key = Object.keys(CAT_IMAGES).find(k => category.includes(k))
  return key ? CAT_IMAGES[key] : CAT_IMAGES.default
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
      <div className="rounded-3xl bg-gradient-to-br from-neutral-800 to-neutral-700 h-[340px]" />
      <div className="rounded-3xl bg-gradient-to-br from-gray-100 to-gray-200 h-[340px]" />
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function FeaturedAppliance() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const { addItem } = useCart()
  const { show: showToast } = useCartToast()

  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [added,    setAdded]    = useState({})

  useEffect(() => {
    api.get('/products/featured')
      .then(res => {
        const mapped = (res.data || []).map(mapProduct).slice(0, 2)
        setProducts(mapped)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleAdd = (product, e) => {
    e.preventDefault()
    addItem(product)
    showToast(product)
    setAdded(prev => ({ ...prev, [product.id]: true }))
    setTimeout(() => setAdded(prev => ({ ...prev, [product.id]: false })), 1800)
  }

  if (loading) return <Skeleton />

  // لو مفيش منتجات من الـ API، اظهر nothing بدل placeholder وهمي
  if (products.length === 0) return null

  return (
    <section ref={ref} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {products.map((product, i) => {
        const img = product.image || getCatImage(product.category)
        const isAdded = !!added[product.id]

        return (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl overflow-hidden h-[300px] sm:h-[340px] group cursor-pointer shadow-sm"
          >
            {/* BG Image */}
            <img
              src={img}
              alt={product.name}
              onError={e => { e.target.src = getImgFallback(product.category) }}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5" />

            {/* Discount badge */}
            {product.discountPct > 0 && (
              <div className="absolute top-4 right-4 bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow">
                -{product.discountPct}%
              </div>
            )}

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
              <p className="text-[10px] text-gray-300 font-medium mb-1">{product.category}</p>
              <h3 className="text-base sm:text-lg font-black leading-tight mb-2 drop-shadow-sm line-clamp-2">
                {product.name}
              </h3>

              <div className="flex items-center justify-between gap-3">
                {/* Price */}
                <div>
                  <p className="text-lg sm:text-xl font-black">
                    {Number(product.price).toLocaleString('ar-EG')}
                    <span className="text-xs font-bold mr-1">جم</span>
                  </p>
                  {product.oldPrice && (
                    <p className="text-xs text-gray-400 line-through">
                      {Number(product.oldPrice).toLocaleString('ar-EG')} جم
                    </p>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-2 shrink-0">
                  <motion.button
                    onClick={e => handleAdd(product, e)}
                    whileTap={{ scale: 0.93 }}
                    animate={isAdded ? { backgroundColor: '#16a34a' } : { backgroundColor: 'rgba(255,255,255,0.15)' }}
                    className="h-9 px-4 backdrop-blur-sm border border-white/25 text-white text-xs font-bold rounded-full flex items-center gap-1.5 transition-colors"
                  >
                    {isAdded ? '✓' : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                      </svg>
                    )}
                    {isAdded ? 'تمت' : 'سلة'}
                  </motion.button>

                  <Link
                    to={`/product/${encodeURIComponent(product.slug || product.id)}`}
                    className="h-9 px-4 bg-white text-neutral-950 text-xs font-black rounded-full flex items-center gap-1.5 hover:bg-[#00e5c8] transition-colors shadow-sm"
                  >
                    تسوق الآن
                    <span className="text-xs">←</span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )
      })}
    </section>
  )
}
