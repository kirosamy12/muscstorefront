import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../hooks/useWishlist'
import api, { mapProduct } from '../lib/api'
import { getImgFallback } from '../components/ProductCard'
import { useCartToast } from '../context/CartToastContext'

// ─── Constants ────────────────────────────────────────────────────────────────

const HERO_FALLBACK = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=80'

const SORT_OPTIONS = [
  { label: 'الأقل سعراً',  value: 'price_asc'   },
  { label: 'الأعلى سعراً', value: 'price_desc'  },
  { label: 'الأحدث',       value: 'newest'      },
  { label: 'الأكثر مبيعاً', value: 'popular'    },
]

const PER_PAGE_OPTIONS = [6, 12, 24]

function StarRating({ value = 4.5 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className={`w-3 h-3 ${s <= Math.round(value) ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

function ProductRowCard({ product, index }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { show: showToast } = useCartToast()
  const { toggle: toggleWishlist } = useWishlist(product)
  const [liked, setLiked]   = useState(!!product.isInWishlist)
  const [added, setAdded]   = useState(false)
  const [imgErr, setImgErr] = useState(false)

  const displayImg = (!imgErr && product.image) ? product.image : getImgFallback(product.category)

  const handleAdd = (e) => {
    e.stopPropagation()
    addItem(product)
    showToast(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: (index % 8) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      onClick={() => navigate(`/product/${encodeURIComponent(product.slug)}`)}
      className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col cursor-pointer"
    >
      <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-100 aspect-square">
        <motion.img
          src={displayImg}
          alt={product.name}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.07 }} transition={{ duration: 0.4, ease: 'easeOut' }}
        />

        {product.discount && (
          <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-neutral-900 text-[10px] sm:text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {product.discount}
          </span>
        )}

        <motion.button
          aria-label="أضف للمفضلة"
          onClick={async (e) => {
            e.stopPropagation()
            const next = await toggleWishlist(liked)
            if (typeof next === 'boolean') setLiked(next)
          }}
          whileTap={{ scale: 0.75 }} whileHover={{ scale: 1.15 }}
          className={`absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center transition-colors ${liked ? 'text-red-500' : 'text-neutral-400'}`}
        >
          <svg className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </motion.button>

        <div className="absolute bottom-2.5 inset-x-2.5">
          <motion.button
            onClick={handleAdd}
            whileTap={{ scale: 0.95 }}
            className="w-full bg-white/90 backdrop-blur-sm text-neutral-950 font-bold py-1.5 px-3 rounded-full shadow-lg flex items-center justify-between text-[11px] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <motion.span
              animate={added ? { backgroundColor: '#16a34a', rotate: 360 } : { backgroundColor: '#18191d' }}
              transition={{ duration: 0.35 }}
              className="w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </motion.span>
            <AnimatePresence mode="wait">
              {added
                ? <motion.span key="a" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-green-600 font-bold">✓ تمت الإضافة</motion.span>
                : <motion.span key="b" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>اشتري الآن</motion.span>
              }
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <div className="mt-3 px-1 pb-1 space-y-1">
        <div className="flex items-start justify-between gap-1">
          <div>
            <p className="text-[10px] text-gray-400">{product.category}</p>
            <h4 className="text-xs font-bold text-neutral-800 leading-tight">{product.name}</h4>
          </div>
          <p className="text-sm font-extrabold text-neutral-900 shrink-0">{product.price.toLocaleString('ar-EG')} جنيه</p>
        </div>
        <div className="flex items-center gap-1.5">
          <StarRating value={product.rating} />
          <span className="text-[10px] text-gray-400">({product.reviews})</span>
        </div>
      </div>
    </motion.div>
  )
}

function FilterSidebar({ childrenCats, selectedChildSlug, setSelectedChildSlug, priceRange, setPriceRange, sortBy, setSortBy }) {
  const [openSection, setOpenSection] = useState({ sub: true, price: true, sort: true })
  const toggle = (key) => setOpenSection(s => ({ ...s, [key]: !s[key] }))
  const maxPrice = 100000

  return (
    <aside className="w-full space-y-1">
      {/* Subcategories */}
      {childrenCats.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <button onClick={() => toggle('sub')}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-neutral-900 hover:bg-gray-50 transition-colors">
            <motion.svg className="w-4 h-4 text-gray-400" animate={{ rotate: openSection.sub ? 180 : 0 }} transition={{ duration: 0.2 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </motion.svg>
            <span>نوع المنتج</span>
          </button>
          <AnimatePresence initial={false}>
            {openSection.sub && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                <div className="px-4 pb-3 space-y-2">
                  {childrenCats.map(c => (
                    <label key={c.slug} className="flex items-center justify-between cursor-pointer group">
                      <span className={`text-xs transition-colors ${selectedChildSlug === c.slug ? 'text-neutral-900 font-bold' : 'text-gray-500 group-hover:text-neutral-800'}`}>{c.nameAr}</span>
                      <motion.div
                        onClick={() => setSelectedChildSlug(selectedChildSlug === c.slug ? null : c.slug)}
                        animate={selectedChildSlug === c.slug ? { backgroundColor: '#18191d', borderColor: '#18191d' } : { backgroundColor: '#fff', borderColor: '#d1d5db' }}
                        transition={{ duration: 0.15 }}
                        className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                      >
                        {selectedChildSlug === c.slug && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </motion.div>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Price */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <button onClick={() => toggle('price')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-neutral-900 hover:bg-gray-50 transition-colors">
          <motion.svg className="w-4 h-4 text-gray-400" animate={{ rotate: openSection.price ? 180 : 0 }} transition={{ duration: 0.2 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </motion.svg>
          <span>السعر</span>
        </button>
        <AnimatePresence initial={false}>
          {openSection.price && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
              <div className="px-4 pb-4 space-y-3">
                <div className="relative h-1.5 bg-gray-200 rounded-full">
                  <div className="absolute h-full bg-neutral-900 rounded-full"
                    style={{ left: `${(priceRange[0] / maxPrice) * 100}%`, right: `${100 - (priceRange[1] / maxPrice) * 100}%` }} />
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>إلى</span>
                  <input type="number" value={priceRange[1]}
                    onChange={e => setPriceRange([priceRange[0], Math.min(+e.target.value, maxPrice)])}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1 text-center text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900 text-right" />
                  <span>من</span>
                  <input type="number" value={priceRange[0]}
                    onChange={e => setPriceRange([Math.max(0, +e.target.value), priceRange[1]])}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1 text-center text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900 text-right" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sort */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <button onClick={() => toggle('sort')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-neutral-900 hover:bg-gray-50 transition-colors">
          <motion.svg className="w-4 h-4 text-gray-400" animate={{ rotate: openSection.sort ? 180 : 0 }} transition={{ duration: 0.2 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </motion.svg>
          <span>الترتيب حسب</span>
        </button>
        <AnimatePresence initial={false}>
          {openSection.sort && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
              <div className="px-4 pb-3 space-y-2">
                {SORT_OPTIONS.map(opt => (
                  <label key={opt.value} className="flex items-center justify-between cursor-pointer group">
                    <span className={`text-xs transition-colors ${sortBy === opt.value ? 'text-neutral-900 font-bold' : 'text-gray-500 group-hover:text-neutral-800'}`}>{opt.label}</span>
                    <motion.div
                      onClick={() => setSortBy(opt.value)}
                      animate={sortBy === opt.value ? { backgroundColor: '#18191d', borderColor: '#18191d' } : { backgroundColor: '#fff', borderColor: '#d1d5db' }}
                      transition={{ duration: 0.15 }}
                      className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                    >
                      {sortBy === opt.value && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </motion.div>
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  )
}

function Pagination({ current, total, onChange }) {
  if (total <= 1) return null
  const pages = []
  const from = Math.max(1, current - 2)
  const to   = Math.min(total, from + 4)
  for (let i = from; i <= to; i++) pages.push(i)

  return (
    <div className="flex items-center justify-center gap-1.5 pt-8">
      <motion.button disabled={current === 1} onClick={() => onChange(current - 1)}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-30 transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
      </motion.button>

      {pages.map(p => (
        <motion.button key={p} onClick={() => onChange(p)}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          animate={current === p ? { backgroundColor: '#18191d', color: '#ffffff', scale: 1.05 } : { backgroundColor: '#fff', color: '#6b7280' }}
          transition={{ duration: 0.2 }}
          className="w-8 h-8 rounded-full border border-gray-200 text-xs font-bold flex items-center justify-center transition-colors">
          {p}
        </motion.button>
      ))}

      <motion.button disabled={current === total} onClick={() => onChange(current + 1)}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
        className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-30 transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
      </motion.button>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CategoryPage() {
  const { slug: rawSlug } = useParams()
  const slug = decodeURIComponent(rawSlug || '')
  const [searchParams] = useSearchParams()
  const discountOnly = searchParams.get('discount') === 'true'

  const [category,      setCategory]      = useState(null)
  const [childrenCats,  setChildrenCats]  = useState([])
  const [products,      setProducts]      = useState([])
  const [totalPages,    setTotalPages]    = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [loading,       setLoading]       = useState(true)

  const [selectedChildSlug, setSelectedChildSlug] = useState(null)
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [sortBy, setSortBy]         = useState('newest')
  const [perPage, setPerPage]       = useState(12)
  const [page, setPage]             = useState(1)
  const [search, setSearch]         = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const gridRef = useRef(null)

  // جلب الـ category نفسها + الـ children
  useEffect(() => {
    setSelectedChildSlug(null)
    setPage(1)
    setLoading(true)
    api.get(`/categories/${encodeURIComponent(slug)}`)
      .then(res => {
        setCategory(res.data)
        setChildrenCats(res.data?.children || [])
      })
      .catch(() => setCategory(null))
  }, [slug])

  // جلب المنتجات بالفلاتر
  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    const activeCatSlug = selectedChildSlug || slug
    params.set('categorySlug', activeCatSlug)
    params.set('page',  page)
    params.set('limit', perPage)
    if (priceRange[0] > 0) params.set('minPrice', priceRange[0])
    if (priceRange[1] < 100000) params.set('maxPrice', priceRange[1])
    if (search.trim()) params.set('search', search.trim())
    if (discountOnly) params.set('discount', 'true')

    // ترتيب
    if (sortBy === 'price_asc')  { params.set('sort', 'price');    params.set('dir', 'asc')  }
    if (sortBy === 'price_desc') { params.set('sort', 'price');    params.set('dir', 'desc') }
    if (sortBy === 'newest')     { params.set('sort', 'createdAt');params.set('dir', 'desc') }
    if (sortBy === 'popular')    { params.set('sort', 'soldCount');params.set('dir', 'desc') }

    api.get(`/products?${params}`)
      .then(res => {
        setProducts((res.data || []).map(mapProduct))
        setTotalProducts(res.pagination?.total ?? (res.data || []).length)
        setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1))
      })
      .catch(() => { setProducts([]); setTotalPages(1) })
      .finally(() => setLoading(false))
  }, [slug, selectedChildSlug, priceRange, sortBy, page, perPage, search, discountOnly])

  // Reset page على تغيير الفلاتر
  useEffect(() => { setPage(1) }, [selectedChildSlug, sortBy, perPage, search, priceRange])

  const handlePageChange = (p) => {
    setPage(p)
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const catName = category?.nameAr || 'الأقسام'

  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="px-3 sm:px-6 lg:px-10">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[180px] sm:min-h-[240px] flex items-center"
        >
          <img src={category?.image || HERO_FALLBACK} alt={catName}
            className="absolute inset-0 w-full h-full object-cover brightness-[0.35]" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/40 to-transparent" />
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5, type: 'spring' }}
            className="absolute top-5 left-6 sm:top-7 sm:left-10"
          >
            <div className="bg-[#00e5c8] text-black text-[10px] sm:text-xs font-black px-2.5 py-1 leading-tight rounded">
              {discountOnly ? <div>عروض</div> : <div>{(category?.children?.length ?? 0) + 0 > 0 ? 'تشكيلة واسعة' : 'قسم مميز'}</div>}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full px-6 sm:px-10 py-8 text-right"
          >
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
              {discountOnly ? `عروض ${catName}` : catName}
            </h1>
            <p className="text-xs sm:text-sm text-gray-200 mt-2">
              {loading ? 'جاري تحميل المنتجات...' : `${totalProducts} منتج متاح`}
            </p>
          </motion.div>
        </motion.section>
      </div>

      {/* ── Content ──────────────────────────────────────────────────── */}
      <div className="px-3 sm:px-6 lg:px-10 mt-6 pb-14">

        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}
          className="flex items-center gap-1.5 text-xs text-gray-400 mb-5 justify-end"
        >
          <span className="font-semibold text-neutral-700">{catName}</span>
          <span className="text-gray-300">›</span>
          <span className="hover:text-neutral-700 transition-colors">الأقسام</span>
          <span className="text-gray-300">›</span>
          <Link to="/" className="hover:text-neutral-700 transition-colors">الرئيسية</Link>
        </motion.nav>

        <div className="flex gap-5 items-start">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block w-52 xl:w-60 shrink-0 sticky top-24 space-y-2"
          >
            <FilterSidebar
              childrenCats={childrenCats}
              selectedChildSlug={selectedChildSlug} setSelectedChildSlug={setSelectedChildSlug}
              priceRange={priceRange} setPriceRange={setPriceRange}
              sortBy={sortBy} setSortBy={setSortBy}
            />
          </motion.div>

          {/* Products area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }}
              className="flex flex-wrap items-center gap-3 mb-5"
            >
              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-0 shadow-sm focus-within:ring-2 focus-within:ring-neutral-900 transition-all">
                <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <input
                  type="text" placeholder="بحث..." value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="text-xs flex-1 outline-none bg-transparent text-right placeholder:text-gray-400" dir="rtl"
                />
              </div>

              <div className="relative">
                <select value={perPage} onChange={e => setPerPage(+e.target.value)} dir="rtl"
                  className="text-xs bg-white border border-gray-200 rounded-xl px-3 py-2 pr-7 shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 appearance-none cursor-pointer text-neutral-700">
                  {PER_PAGE_OPTIONS.map(n => <option key={n} value={n}>عرض {n} في الصفحة</option>)}
                </select>
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>

              <div className="relative lg:hidden">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} dir="rtl"
                  className="text-xs bg-white border border-gray-200 rounded-xl px-3 py-2 pr-7 shadow-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 appearance-none cursor-pointer text-neutral-700">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>

              <motion.button onClick={() => setShowFilters(!showFilters)} whileTap={{ scale: 0.95 }}
                className="lg:hidden flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-neutral-700 shadow-sm">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M3 4h18M7 12h10M11 20h2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span>فلتر</span>
              </motion.button>

              <span className="text-xs text-gray-400 mr-auto">{loading ? '...' : `${totalProducts} منتج`}</span>
            </motion.div>

            {/* Mobile filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }} className="lg:hidden overflow-hidden mb-4"
                >
                  <FilterSidebar
                    childrenCats={childrenCats}
                    selectedChildSlug={selectedChildSlug} setSelectedChildSlug={setSelectedChildSlug}
                    priceRange={priceRange} setPriceRange={setPriceRange}
                    sortBy={sortBy} setSortBy={setSortBy}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active chips */}
            <AnimatePresence>
              {(selectedChildSlug || search || discountOnly) && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  className="flex flex-wrap gap-2 mb-4"
                >
                  {selectedChildSlug && (
                    <span className="inline-flex items-center gap-1.5 bg-neutral-900 text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                      {childrenCats.find(c => c.slug === selectedChildSlug)?.nameAr || selectedChildSlug}
                      <button onClick={() => setSelectedChildSlug(null)} className="hover:text-gray-300">✕</button>
                    </span>
                  )}
                  {search && (
                    <span className="inline-flex items-center gap-1.5 bg-neutral-900 text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                      "{search}"
                      <button onClick={() => setSearch('')} className="hover:text-gray-300">✕</button>
                    </span>
                  )}
                  {discountOnly && (
                    <span className="inline-flex items-center gap-1.5 bg-amber-500 text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                      العروض فقط
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grid */}
            <div ref={gridRef}>
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-3 space-y-3 animate-pulse">
                      <div className="aspect-square rounded-xl bg-gray-100" />
                      <div className="h-3 w-2/3 bg-gray-100 rounded" />
                      <div className="h-3 w-1/3 bg-gray-100 rounded" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-gray-400 space-y-3 bg-white rounded-2xl border border-gray-100"
                >
                  <svg className="w-14 h-14 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                  </svg>
                  <p className="text-sm font-semibold">لا توجد منتجات مطابقة</p>
                  <p className="text-xs">جرّب تغيير الفلاتر أو امسح البحث</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {products.map((p, i) => (
                    <ProductRowCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              )}

              <Pagination current={page} total={totalPages} onChange={handlePageChange} />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
