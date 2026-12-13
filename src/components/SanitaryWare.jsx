import { motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard, { ProductCardSkeleton } from './ProductCard'
import api, { mapProduct } from '../lib/api'

const FALLBACK = [
  { id: 1, slug: 'san-1', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80', category: 'أطقم صحي', name: 'طقم تواليت فاخر', price: 12000, showBuyBtn: true },
  { id: 2, slug: 'san-2', image: 'https://images.unsplash.com/photo-1620626011761-996317702782?w=800&q=80', category: 'خلاطات وشاور', name: 'خلاط مياه Grohe', price: 8500, showBuyBtn: false },
  { id: 3, slug: 'san-3', image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80', category: 'أطقم صحي', name: 'طقم تواليت صحي', price: 9200, showBuyBtn: true },
]

export default function SanitaryWare() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [catSlug, setCatSlug]   = useState('')

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        const root = (res.data || []).find(c => (c.nameAr || '').includes('صح'))
        if (!root) { setProducts(FALLBACK); return }
        setCatSlug(root.slug)
        return api.get(`/products?categorySlug=${encodeURIComponent(root.slug)}&limit=6`)
          .then(pres => {
            const mapped = (pres.data || []).map(mapProduct)
            setProducts(mapped.length > 0 ? mapped.map(p => ({ ...p, showBuyBtn: true })) : FALLBACK)
          })
      })
      .catch(() => setProducts(FALLBACK))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section ref={ref} className="space-y-6 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <Link
            to={catSlug ? `/category/${encodeURIComponent(catSlug)}` : '/category'}
            className="inline-flex items-center gap-2 bg-[#18191d] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-black transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-white text-neutral-900 flex items-center justify-center text-[10px]">←</span>
            <span>تسوق الآن</span>
          </Link>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, x: 20 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-xl md:text-2xl font-black text-neutral-900"
        >
          أطقم الصحي والتواليت
        </motion.h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {loading
          ? [0, 1, 2].map(i => <ProductCardSkeleton key={i} />)
          : products.slice(0, 3).map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={p} showBuyBtn={!!p.showBuyBtn} />
              </motion.div>
            ))
        }
      </div>
    </section>
  )
}
