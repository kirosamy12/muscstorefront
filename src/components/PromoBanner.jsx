import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'

const TICKERS = [
  '⚡ خصومات حصرية', '🚚 توصيل سريع', '✅ ضمان الوكيل',
  '🔁 استرجاع 14 يوم', '💳 تقسيط بدون فوائد', '🏆 أفضل الأسعار',
]

export default function PromoBanner() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY  = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['8px', '-8px'])

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl overflow-hidden shadow-xl bg-neutral-900 relative"
    >
      {/* BG */}
      <div className="relative min-h-[280px] sm:min-h-[320px] flex items-center justify-center overflow-hidden">
        <motion.img
          style={{ y: imgY }}
          src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600&q=80"
          alt="عروض وتخفيضات"
          className="absolute inset-0 w-full h-full object-cover brightness-[0.35] scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-950/80 via-neutral-900/60 to-neutral-950/40" />

        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#00e5c8]/8 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-purple-500/8 blur-3xl pointer-events-none" />

        <motion.div
          style={{ y: textY }}
          className="relative z-10 text-center px-6 py-10 max-w-xl mx-auto space-y-5"
        >
          {/* Badge */}
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="inline-block bg-[#00e5c8]/20 border border-[#00e5c8]/40 text-[#00e5c8] text-[10px] font-black tracking-widest px-3 py-1 rounded-full"
          >
            عروض الموسم
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight"
          >
            خصومات تصل إلى
            <span className="text-[#00e5c8]"> ٥٠٪</span>
            <br />على جميع المنتجات
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-xs sm:text-sm text-gray-300 leading-relaxed"
          >
            أجهزة كهربائية، منتجات صحية، وخلاطات — أصلية بضمان وأسعار مش هتلاقيها في أي مكان تاني.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.25 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-1"
          >
            <Link
              to="/category"
              className="inline-flex items-center gap-2 bg-white text-neutral-950 text-xs sm:text-sm font-black px-6 py-2.5 rounded-full shadow-lg hover:bg-[#00e5c8] transition-all duration-200"
            >
              <span>تسوق الآن</span>
              <span className="w-5 h-5 rounded-full bg-neutral-900 text-white flex items-center justify-center text-[10px]">←</span>
            </Link>
            <Link
              to="/search?q=خصم"
              className="inline-flex items-center gap-2 border border-white/30 text-white text-xs font-semibold px-4 py-2.5 rounded-full hover:bg-white/10 transition-colors"
            >
              عرض كل الخصومات
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Ticker ribbon */}
      <div className="bg-black/80 border-t border-neutral-800/60 py-2.5 overflow-hidden">
        <div className="flex whitespace-nowrap" style={{ animation: 'marquee 28s linear infinite' }}>
          {[0, 1, 2, 3].map(rep => (
            <span key={rep} className="flex items-center shrink-0">
              {TICKERS.map((t, i) => (
                <span key={i} className="flex items-center gap-4 mx-6">
                  <span className="text-xs font-semibold text-gray-300">{t}</span>
                  <span className="text-neutral-700">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
