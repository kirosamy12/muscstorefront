import { motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600&q=80'

const STATS = [
  { value: '+٢٠٠', label: 'منتج أصلي' },
  { value: 'سريع',  label: 'توصيل لكل مصر' },
  { value: 'ضمان', label: 'سنة على كل جهاز' },
]

export default function HeroBanner() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY    = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const textY   = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])

  const [banner, setBanner] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    api.get('/banners?position=HERO')
      .then(res => { const b = (res.data || [])[0]; if (b) setBanner(b) })
      .catch(() => {})
  }, [])

  const bg = banner?.image || FALLBACK_IMAGE

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.25 } } }
  const fadeUp    = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } } }
  const fadeIn    = { hidden: { opacity: 0 },         show: { opacity: 1, transition: { duration: 0.5 } } }

  return (
    <section
      ref={ref}
      className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-neutral-900 min-h-[320px] sm:min-h-[400px] md:min-h-[460px] flex items-end"
    >
      {/* BG Image */}
      <motion.div style={{ y: imgY }} className="absolute inset-0">
        <img
          src={bg}
          alt={banner?.title || 'Musc Store'}
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
        {!loaded && <div className="absolute inset-0 bg-neutral-800 animate-pulse" />}
        {/* Multi-layer gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ y: textY, opacity }}
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full px-6 sm:px-10 md:px-14 py-8 sm:py-12 space-y-5"
      >
        {/* Badge */}
        <motion.span variants={fadeIn}
          className="inline-flex items-center gap-2 bg-white/12 backdrop-blur-md border border-white/20 text-white text-[10px] sm:text-xs font-bold tracking-widest px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00e5c8] animate-pulse" />
          MUSC STORE
        </motion.span>

        {/* Headline */}
        <motion.h1 variants={fadeUp}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] max-w-2xl">
          كل اللي بيتك
          <br />
          <span className="text-[#00e5c8]">محتاجه</span>{' '}
          <span className="text-white">في مكان</span>
          <br />
          <span className="text-white">واحد</span>
        </motion.h1>

        {/* Sub */}
        <motion.p variants={fadeUp}
          className="text-sm sm:text-base text-gray-300 max-w-md leading-relaxed">
          أجهزة كهربائية ومنتجات صحية أصلية — بأسعار وتوصيل ما تشافهمش في مكان تاني.
        </motion.p>

        {/* CTA */}
        <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3">
          <Link to="/category"
            className="inline-flex items-center gap-2 bg-white text-neutral-950 text-sm font-black px-6 py-3 rounded-full shadow-xl hover:bg-[#00e5c8] hover:text-neutral-900 transition-all duration-200">
            ابدأ التسوق
            <span className="text-base">→</span>
          </Link>
          <Link to="/account"
            className="inline-flex items-center gap-2 border border-white/35 text-white text-sm font-bold px-5 py-3 rounded-full hover:bg-white/10 transition-colors backdrop-blur-sm">
            حسابي
          </Link>
        </motion.div>

        {/* Stats strip */}
        <motion.div variants={fadeIn}
          className="hidden sm:flex items-center gap-6 pt-2 border-t border-white/15 mt-2">
          {STATS.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="text-right">
                <p className="text-xs font-black text-white">{s.value}</p>
                <p className="text-[9px] text-gray-400">{s.label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}
