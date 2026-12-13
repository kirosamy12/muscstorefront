import { motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'

// Fallbacks ذكية لكل قسم
const CAT_FALLBACKS = {
  'كهربائي': 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&q=80',
  'صحي':     'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80',
  'default': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80',
}

function getFallback(name = '') {
  if (name.includes('كهرب') || name.includes('أجهزة')) return CAT_FALLBACKS['كهربائي']
  if (name.includes('صح')   || name.includes('حمام'))  return CAT_FALLBACKS['صحي']
  return CAT_FALLBACKS['default']
}

function CategoryCard({ cat, index }) {
  const [imgErr, setImgErr] = useState(false)
  const img = (!imgErr && cat.image) ? cat.image : getFallback(cat.name)

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="group"
    >
      <Link
        to={`/category/${encodeURIComponent(cat.slug)}`}
        className="block relative overflow-hidden rounded-3xl h-72 sm:h-80 shadow-md"
      >
        {/* Image */}
        <img
          src={img}
          alt={cat.name}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        {/* Hover shine */}
        <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors duration-300" />

        {/* Text */}
        <div className="absolute bottom-0 right-0 left-0 p-5 text-white text-right space-y-1.5">
          <div className="flex items-end justify-between">
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.12 + 0.3 }}
              className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/20 text-[10px] font-bold px-2.5 py-1 rounded-full"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#00e5c8]" />
              {cat.productCount > 0 ? `${cat.productCount}+ منتج` : 'تسوق الآن'}
            </motion.span>
            <p className="text-xl font-black drop-shadow-sm">{cat.name}</p>
          </div>

          {/* Arrow */}
          <div className="flex justify-start">
            <motion.div
              className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              whileHover={{ x: -4 }}
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
              </svg>
            </motion.div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-3xl h-72 sm:h-80 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse" />
  )
}

export default function ShopByCategory() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        const roots = res.data || []
        if (roots.length > 0) {
          setCategories(roots.map(c => ({
            id:    c.id,
            name:  c.nameAr,
            slug:  c.slug,
            image: c.image,
            productCount:
              (c.productCount ?? 0) +
              (c.children || []).reduce((s, ch) => s + (ch.productCount ?? 0), 0),
          })))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section ref={ref} className="space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.45 }}
        className="flex items-center justify-between"
      >
        <Link
          to="/category"
          className="text-xs font-semibold bg-neutral-900 text-white px-3 py-1.5 rounded-full hover:bg-black transition-colors"
        >
          تسوق حسب القسم
        </Link>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">الأقسام</h2>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {loading
          ? [0, 1].map(i => <SkeletonCard key={i} />)
          : categories.map((cat, i) => <CategoryCard key={cat.id} cat={cat} index={i} />)
        }
      </div>
    </section>
  )
}
