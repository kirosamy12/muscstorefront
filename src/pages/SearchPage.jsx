import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import api, { mapProduct } from '../lib/api'

// Chips سريعة ثابتة
const QUICK_CHIPS = [
  { label: 'تلفزيونات',      q: 'تلفزيون' },
  { label: 'غسالات',         q: 'غسالة'   },
  { label: 'تكييفات',        q: 'تكييف'   },
  { label: 'أطقم صحي',       q: 'تواليت'  },
  { label: 'خلاطات',         q: 'خلاط'    },
  { label: 'بوتجازات',       q: 'بوتجاز'  },
]

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const q = searchParams.get('q') || ''

  const [input,    setInput]    = useState(q)
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(false)
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [hasMore,  setHasMore]  = useState(false)
  const LIMIT = 12

  // جلب المنتجات
  const fetchProducts = useCallback(async (query, pageNum) => {
    if (!query.trim()) { setProducts([]); setTotal(0); setLoading(false); return }
    setLoading(true)
    try {
      const res = await api.get(`/products?search=${encodeURIComponent(query.trim())}&limit=${LIMIT}&page=${pageNum}`)
      const mapped = (res.data || []).map(mapProduct)
      setProducts(prev => pageNum === 1 ? mapped : [...prev, ...mapped])
      setTotal(res.pagination?.total ?? mapped.length)
      setHasMore((res.pagination?.page ?? 1) < (res.pagination?.totalPages ?? 1))
    } catch {
      setProducts([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setInput(q)
    setPage(1)
    fetchProducts(q, 1)
  }, [q, fetchProducts])

  const submit = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    navigate(`/search?q=${encodeURIComponent(input.trim())}`)
  }

  const loadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchProducts(q, nextPage)
  }

  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      <Navbar />

      <div className="px-3 sm:px-6 lg:px-10 py-6 pb-16 max-w-6xl mx-auto space-y-6">

        {/* Search bar */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <form onSubmit={submit}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-neutral-900 focus-within:border-neutral-900 transition-all">
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <input
              type="text" dir="rtl" value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="ابحث عن منتج، ماركة، أو كود..."
              className="flex-1 text-sm text-right outline-none placeholder:text-gray-300 text-neutral-900 bg-transparent"
            />
            {input && (
              <button type="button" onClick={() => setInput('')}
                className="text-gray-400 hover:text-gray-600 shrink-0 text-sm font-bold">✕</button>
            )}
            <button type="submit"
              className="bg-[#18191d] text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-black transition-colors shrink-0">
              بحث
            </button>
          </form>

          {/* Quick chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-gray-400 font-semibold shrink-0">بحث سريع:</span>
            {QUICK_CHIPS.map(chip => (
              <motion.button
                key={chip.q}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/search?q=${encodeURIComponent(chip.q)}`)}
                className={`text-[11px] font-semibold px-3 py-1 rounded-full border transition-all ${
                  q === chip.q
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-neutral-900 hover:text-neutral-900'
                }`}
              >
                {chip.label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Result count */}
        {q && !loading && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-xs text-gray-400">
            {total > 0
              ? <><span className="font-bold text-neutral-900">{total}</span> نتيجة عن "{q}"</>
              : `لا توجد نتائج عن "${q}"`
            }
          </motion.p>
        )}

        {/* Results grid */}
        <AnimatePresence mode="wait">
          {!q.trim() ? (
            /* Empty — no query */
            <motion.div key="empty-query"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl border border-gray-100 py-20 flex flex-col items-center gap-4 text-center">
              <span className="text-5xl">🔍</span>
              <p className="text-sm font-bold text-neutral-900">ابحث عن أي منتج</p>
              <p className="text-xs text-gray-400 max-w-xs">اكتب اسم المنتج أو الماركة أو الكود للعثور عليه بسرعة</p>
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {QUICK_CHIPS.map(chip => (
                  <button
                    key={chip.q}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(chip.q)}`)}
                    className="text-xs font-semibold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-neutral-900 hover:text-white transition-colors"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : loading && products.length === 0 ? (
            /* Loading skeletons */
            <motion.div key="loading"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </motion.div>
          ) : products.length === 0 ? (
            /* No results */
            <motion.div key="no-results"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-white rounded-2xl border border-gray-100 py-20 flex flex-col items-center gap-4 text-center">
              <span className="text-5xl">😕</span>
              <p className="text-sm font-bold text-neutral-900">مفيش نتائج عن "{q}"</p>
              <p className="text-xs text-gray-400">جرّب كلمة أبسط أو تصفح الأقسام</p>
              <div className="flex flex-wrap gap-2 justify-center mt-1">
                {QUICK_CHIPS.map(chip => (
                  <button key={chip.q}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(chip.q)}`)}
                    className="text-xs font-semibold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-neutral-900 hover:text-white transition-colors">
                    {chip.label}
                  </button>
                ))}
              </div>
              <Link to="/"
                className="mt-2 bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-black transition-colors">
                العودة للرئيسية
              </Link>
            </motion.div>
          ) : (
            /* Results */
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={p} showBuyBtn />
                  </motion.div>
                ))}
                {/* Loading more skeletons */}
                {loading && Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={`sk-${i}`} />)}
              </div>

              {/* Load more */}
              {hasMore && !loading && (
                <div className="flex justify-center mt-8">
                  <motion.button
                    onClick={loadMore}
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    className="bg-white border border-gray-200 text-sm font-bold px-8 py-3 rounded-full hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all shadow-sm"
                  >
                    تحميل المزيد ({total - products.length} باقي)
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Footer />
    </div>
  )
}
