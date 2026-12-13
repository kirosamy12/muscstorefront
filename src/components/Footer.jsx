import { useState, useRef } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

const FacebookIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
)

const InstagramIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
)

const TikTokIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
)

export default function Footer() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
    setTimeout(() => { setSubmitted(false); setEmail('') }, 3000)
  }

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
  }
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  }

  const socials = [
    { label: 'Facebook', Icon: FacebookIcon },
    { label: 'Instagram', Icon: InstagramIcon },
    { label: 'TikTok', Icon: TikTokIcon },
  ]

  return (
    <footer ref={ref} className="bg-[#18191d] text-white mt-14 border-t border-neutral-800">
      <motion.div
        variants={container}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
        className="max-w-6xl mx-auto px-6 py-12 space-y-12"
      >
        {/* Newsletter & Social */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-neutral-800"
        >
          {/* Social Icons */}
          <div className="flex items-center gap-4 order-2 md:order-1">
            <span className="text-xs text-gray-400 hidden sm:inline">وسائل التواصل الإجتماعي</span>
            <div className="flex items-center gap-3">
              {socials.map(({ label, Icon }) => (
                <motion.a
                  key={label}
                  href="#"
                  aria-label={label}
                  whileHover={{ scale: 1.15, backgroundColor: '#ffffff', color: '#18191d' }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center transition-colors"
                >
                  <Icon />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto order-1 md:order-2">
            <span className="text-xs font-semibold text-gray-200">اشترك الآن لمعرفة كل العروض</span>
            <form className="flex items-center gap-2 w-full sm:w-auto" onSubmit={handleSubmit}>
              <input
                type="email"
                dir="rtl"
                placeholder="البريد الإلكتروني"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white text-neutral-900 placeholder:text-gray-400 text-xs px-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-neutral-400 w-full sm:w-56 text-right transition-all"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="inline-flex items-center gap-1.5 bg-white text-neutral-900 text-xs font-bold px-4 py-2 rounded-full hover:bg-gray-100 transition-colors shrink-0 relative overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.span
                      key="done"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="text-green-600 font-bold"
                    >
                      ✓ شكراً!
                    </motion.span>
                  ) : (
                    <motion.span
                      key="sub"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-1.5"
                    >
                      <span className="w-4 h-4 rounded-full bg-neutral-900 text-white flex items-center justify-center text-[10px]">←</span>
                      <span>اشتراك</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </form>
          </div>
        </motion.div>

        {/* Footer Links */}
        <motion.div
          variants={container}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 text-right"
        >
          {[
            {
              title: 'الأجهزة الكهربائية',
              items: ['تكييفات', 'تلفزيونات', 'ثلاجات', 'غسالات', 'بوتجازات', 'سخانات'],
              grid: true,
            },
            {
              title: 'الصحي والتواليت',
              items: ['الخلاطات وأنظمة الدفن والشاور', 'أحواض وحدات وحلل', 'أطقم الصحي والتواليت'],
            },
            {
              title: 'خدمة العملاء',
              items: ['سياسة الشحن والتوصيل', 'سياسة الاسترجاع والاستبدال', 'الشروط والأحكام', 'الأسئلة الشائعة'],
            },
          ].map((col) => (
            <motion.div key={col.title} variants={fadeUp} className="space-y-3">
              <h5 className="text-base font-bold text-white tracking-wide">{col.title}</h5>
              <div className={col.grid ? 'grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-400' : 'space-y-2 text-xs text-gray-400'}>
                {col.items.map((item) => (
                  <motion.a
                    key={item}
                    href="#"
                    whileHover={{ color: '#ffffff', x: -3 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="block hover:text-white transition-colors"
                  >
                    {item}
                  </motion.a>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          variants={fadeUp}
          className="pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400"
        >
          <div className="flex items-center gap-2">
            <motion.span whileHover={{ color: '#ffffff' }} className="text-white font-medium cursor-pointer">عربي</motion.span>
            <span className="text-gray-600">-</span>
            <motion.span whileHover={{ color: '#ffffff' }} className="text-gray-400 cursor-pointer">English</motion.span>
          </div>

          <div className="flex items-center gap-2">
            {['VISA', 'MC', 'PayPal', 'Apple Pay'].map((p) => (
              <motion.span
                key={p}
                whileHover={{ scale: 1.1, y: -2 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="px-2 py-0.5 bg-white text-neutral-900 font-bold rounded text-[10px] cursor-pointer"
              >
                {p === 'MC' ? (
                  <span className="flex items-center">
                    <span className="w-2.5 h-2.5 bg-red-600 rounded-full inline-block -ml-1" />
                    <span className="w-2.5 h-2.5 bg-amber-500 rounded-full inline-block" />
                  </span>
                ) : p}
              </motion.span>
            ))}
          </div>

          <p className="text-[11px] text-gray-500">جميع الحقوق محفوظة لدى متجري © 2024</p>
        </motion.div>
      </motion.div>
    </footer>
  )
}
