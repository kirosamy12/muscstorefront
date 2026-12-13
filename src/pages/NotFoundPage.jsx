import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function NotFoundPage() {
  const navigate = useNavigate()

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
  }
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <motion.div
          variants={container} initial="hidden" animate="show"
          className="text-center max-w-md space-y-6"
        >
          {/* 404 number */}
          <motion.div variants={fadeUp} className="relative">
            <span className="text-[120px] sm:text-[160px] font-black text-gray-100 leading-none select-none">
              404
            </span>
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="absolute inset-0 flex items-center justify-center text-5xl"
            >
              🔍
            </motion.div>
          </motion.div>

          {/* Text */}
          <motion.div variants={fadeUp} className="space-y-2">
            <h1 className="text-2xl font-black text-neutral-900">الصفحة غير موجودة</h1>
            <p className="text-sm text-gray-500 leading-relaxed">
              يبدو أن هذه الصفحة انتقلت إلى مكان آخر، أو أن الرابط غير صحيح.
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-3 flex-wrap">
            <motion.button
              onClick={() => navigate(-1)}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 border border-gray-200 text-neutral-700 text-sm font-bold px-5 py-2.5 rounded-full hover:border-neutral-400 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
              </svg>
              الصفحة السابقة
            </motion.button>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/"
                className="inline-flex items-center gap-2 bg-[#18191d] text-white text-sm font-bold px-5 py-2.5 rounded-full hover:bg-black transition-colors">
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">←</span>
                الرئيسية
              </Link>
            </motion.div>
          </motion.div>

          {/* Quick links */}
          <motion.div variants={fadeUp} className="pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-3">أو تصفح:</p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {[
                { label: 'الأجهزة الكهربائية', to: '/category/washers' },
                { label: 'المنتجات الصحية',    to: '/category/sanitary' },
                { label: 'سلة المشتريات',       to: '/cart' },
              ].map(link => (
                <Link key={link.to} to={link.to}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  )
}
