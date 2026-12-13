import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import ProductCard, { ProductCardSkeleton } from './ProductCard'
import api, { mapProduct } from '../lib/api'

// Countdown unit
function TimeUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <motion.span
        key={value}
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="bg-[#18191d] text-white text-xs sm:text-sm font-black px-2.5 py-1.5 rounded-xl min-w-[2.4rem] text-center tabular-nums"
      >
        {String(value).padStart(2, '0')}
      </motion.span>
      <span className="text-[9px] text-gray-400 mt-1 font-medium">{label}</span>
    </div>
  )
}

export default function LimitedTimeOffers() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [current,   setCurrent]   = useState(0)
  const [direction, setDirection] = useState(1)
  const [timeLeft,  setTimeLeft]  = useState(3600)

  useEffect(() => {
    api.get('/products?discount=true&limit=8')
      .then(res => {
        const mapped = (res.data || []).map(mapProduct)
        if (mapped.length > 0) return setProducts(mapped.map(p => ({ ...p, showBuyBtn: true })))
        return api.get('/products/featured')
          .then(r => {
            const feat = (r.data || []).map(mapProduct)
            if (feat.length > 0) setProducts(feat.map(p => ({ ...p, showBuyBtn: true })))
          })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const t = setInterval(() => setTimeLeft(s => (s > 0 ? s - 1 : 3599)), 1000)
    return () => clearInterval(t)
  }, [])

  const hh = Math.floor(timeLeft / 3600)
  const mm = Math.floor((timeLeft % 3600) / 60)
  const ss = timeLeft % 60

  const VISIBLE = 3
  const total   = products.length

  const goNext = () => { setDirection(1);  setCurrent(c => (c + 1) % Math.max(total, 1)) }
  const goPrev = () => { setDirection(-1); setCurrent(c => (c - 1 + Math.max(total, 1)) % Math.max(total, 1)) }
  const visible = Array.from({ length: Math.min(VISIBLE, Math.max(total, 1)) }, (_, i) =>
    products[(current + i) % Math.max(total, 1)]
  ).filter(Boolean)

  return (
    <section ref={ref} className="space-y-5 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        {/* CTA */}
        <Link
          to="/category"
          className="inline-flex items-center gap-2 bg-[#18191d] text-white text-xs font-semibold px-4 py-2 rounded-full hover:bg-black transition-colors group"
        >
          <motion.span
            className="w-4 h-4 rounded-full bg-white text-neutral-900 flex items-center justify-center text-[10px]"
            whileHover={{ x: -3 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >←</motion.span>
          <span>تسوق الآن</span>
        </Link>

        <div className="flex items-center gap-3">
          {/* Countdown */}
          <div className="hidden sm:flex items-center gap-1.5">
            <TimeUnit value={hh} label="ساعة" />
            <span className="text-gray-400 font-black text-sm pb-4">:</span>
            <TimeUnit value={mm} label="دقيقة" />
            <span className="text-gray-400 font-black text-sm pb-4">:</span>
            <TimeUnit value={ss} label="ثانية" />
          </div>

          <div className="flex items-center gap-2">
            <motion.span
              animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
              className="text-amber-500 text-xl"
            >⚡</motion.span>
            <h2 className="text-xl md:text-2xl font-black text-neutral-900">لفترة محدودة</h2>
          </div>
        </div>
      </div>

      {/* Mobile countdown */}
      <div className="flex sm:hidden items-center justify-center gap-2">
        <TimeUnit value={hh} label="ساعة" />
        <span className="text-gray-400 font-black pb-4">:</span>
        <TimeUnit value={mm} label="دقيقة" />
        <span className="text-gray-400 font-black pb-4">:</span>
        <TimeUnit value={ss} label="ثانية" />
      </div>

      {/* Carousel */}
      <div className="relative">
        {/* Nav buttons */}
        {!loading && products.length > VISIBLE && (<>
          <motion.button aria-label="السابق" onClick={goPrev}
            whileHover={{ scale: 1.1, backgroundColor: '#000' }} whileTap={{ scale: 0.9 }}
            className="absolute -right-3 md:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center shadow-xl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
          </motion.button>
          <motion.button aria-label="التالي" onClick={goNext}
            whileHover={{ scale: 1.1, backgroundColor: '#000' }} whileTap={{ scale: 0.9 }}
            className="absolute -left-3 md:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center shadow-xl">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
          </motion.button>
        </>)}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {[0, 1, 2].map(i => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              initial={{ opacity: 0, x: direction * 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -50 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5"
            >
              {visible.map(p => (
                <ProductCard key={`${p.id}-${current}`} product={p} showBuyBtn={p.showBuyBtn} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Dots */}
      {!loading && products.length > VISIBLE && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {products.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i) }}
              animate={{ width: i === current ? 24 : 6, backgroundColor: i === current ? '#18191d' : '#d1d5db' }}
              transition={{ duration: 0.25 }}
              className="h-1.5 rounded-full"
            />
          ))}
        </div>
      )}
    </section>
  )
}
