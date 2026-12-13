import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../hooks/useWishlist'
import api, { mapProduct } from '../lib/api'
import { getImgFallback } from '../components/ProductCard'
import { useCartToast } from '../context/CartToastContext'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function StarRating({ value = 4.5, count }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(s => (
          <svg key={s} className={`w-3.5 h-3.5 ${s <= Math.floor(value) ? 'text-amber-400' : s - 0.5 <= value ? 'text-amber-300' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      {count != null && <span className="text-xs text-gray-500">({count} تقييم)</span>}
    </div>
  )
}

function RelatedCard({ product, index, onAdd }) {
  const { toggle: toggleWishlist } = useWishlist(product)
  const [liked, setLiked] = useState(!!product.isInWishlist)
  const [added, setAdded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="group bg-white rounded-2xl sm:rounded-3xl p-2.5 shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col shrink-0 w-48 sm:w-56 cursor-pointer"
      onClick={onAdd.navigate}
    >
      <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-100 aspect-square">
        {product.image
          ? <motion.img src={product.image} alt={product.name} className="w-full h-full object-cover" whileHover={{ scale: 1.07 }} transition={{ duration: 0.4 }} />
          : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px] font-bold">لا صورة</div>}
        {product.discount && (
          <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-neutral-900 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {product.discount}
          </span>
        )}
        <motion.button
          onClick={async (e) => {
            e.stopPropagation()
            const next = await toggleWishlist(liked)
            if (typeof next === 'boolean') setLiked(next)
          }}
          whileTap={{ scale: 0.75 }} whileHover={{ scale: 1.15 }}
          className={`absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center ${liked ? 'text-red-500' : 'text-neutral-400'}`}
        >
          <svg className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </motion.button>
        <motion.button
          onClick={(e) => { e.stopPropagation(); onAdd.add(); setAdded(true); setTimeout(() => setAdded(false), 1600) }}
          whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.05 }}
          className="absolute bottom-2.5 left-2.5 w-7 h-7 rounded-full bg-[#18191d] text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        >
          <AnimatePresence mode="wait">
            {added
              ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-[10px]">✓</motion.span>
              : <motion.svg key="cart" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </motion.svg>
            }
          </AnimatePresence>
        </motion.button>
        {added && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-2.5 inset-x-10 text-center">
            <span className="bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">تمت الإضافة</span>
          </motion.div>
        )}
      </div>
      <div className="mt-3 px-1 pb-1 space-y-0.5">
        <div className="flex items-start justify-between gap-1">
          <div>
            <p className="text-[10px] text-gray-400">{product.category}</p>
            <h4 className="text-xs font-bold text-neutral-800">{product.name}</h4>
          </div>
          <p className="text-sm font-extrabold text-neutral-900 shrink-0">{product.price.toLocaleString('ar-EG')} جنيه</p>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProductPage() {
  const { slug: rawSlug } = useParams()
  const slug = decodeURIComponent(rawSlug || '')
  const navigate = useNavigate()
  const { addItem, installService } = useCart()
  const { show: showToast } = useCartToast()

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [activeImg, setActiveImg]           = useState(0)
  const [selectedColor, setSelectedColor]   = useState(0)
  const [qty, setQty]                       = useState(1)
  const [liked, setLiked]                   = useState(false)
  const [bundleChecked, setBundleChecked]   = useState(true)
  const [cartAdded, setCartAdded]           = useState(false)
  const [zoom, setZoom]                     = useState(false)
  const [zoomPos, setZoomPos]               = useState({ x: 50, y: 50 })

  // useWishlist بعد كل الـ states — product ممكن يكون null, هو بيتعامل معاه
  const { toggle: toggleWishlist } = useWishlist(product)

  const relatedRef    = useRef(null)
  const relatedInView = useInView(relatedRef, { once: true, margin: '-60px' })

  // ── جلب المنتج + الـ related ────────────────────────────────────────────
  useEffect(() => {
    setActiveImg(0); setSelectedColor(0); setQty(1); setLoading(true); setNotFound(false)
    api.get(`/products/${encodeURIComponent(slug)}`)
      .then(res => {
        const mapped = mapProduct(res.data)
        setProduct(mapped)
        setLiked(!!mapped.isInWishlist)   // ← sync liked مع الـ API data
        return api.get(`/products/related/${res.data.id}`)
      })
      .then(res => setRelated((res.data || []).map(mapProduct)))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [slug])

  // الألوان/الـ variants — من variantGroups
  const colors = []
  ;(product?.variantGroups || []).forEach(g => {
    (g.values || []).forEach(v => {
      colors.push({ label: v.label, hex: v.hex || '#18191d', variantId: v.id })
    })
  })

  const images = (product?.images && product.images.length > 0)
    ? product.images
    : (product?.image ? [product.image] : [])

  const [mainImgErr, setMainImgErr] = useState(false)
  const displayImages = images.length > 0 ? images : [getImgFallback(product?.category)]

  const handleAddCart = (goCart = false) => {
    const color = colors[selectedColor]
    addItem(product, qty, {
      variantId:  color?.variantId ?? null,
      color:      selectedColor,
      colorLabel: color?.label ?? null,
      addon: bundleChecked ? { label: installService.label, price: installService.price, active: true } : null,
    })
    showToast(product)
    setCartAdded(true)
    setTimeout(() => {
      setCartAdded(false)
      if (goCart) navigate('/cart')
    }, 1200)
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  const price       = Number(product?.price || 0)
  const oldPrice    = product?.oldPrice || null
  const bundlePrice = installService.price
  const totalPrice  = price * qty + (bundleChecked ? bundlePrice : 0)

  const pageVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }
  const slideLeft  = { hidden: { opacity: 0, x: -40 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }
  const slideRight = { hidden: { opacity: 0, x: 40 },  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }
  const fadeUp     = { hidden: { opacity: 0, y: 24 },  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen antialiased">
        <Navbar />
        <div className="px-3 sm:px-6 lg:px-10 py-10">
          <div className="flex flex-col lg:flex-row gap-8 animate-pulse">
            <div className="w-full lg:w-[55%] aspect-square rounded-3xl bg-gray-200" />
            <div className="flex-1 space-y-4">
              <div className="h-8 w-2/3 bg-gray-200 rounded" />
              <div className="h-4 w-1/3 bg-gray-200 rounded" />
              <div className="h-24 bg-gray-200 rounded" />
              <div className="h-10 w-1/2 bg-gray-200 rounded-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="bg-gray-50 min-h-screen antialiased">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <p className="text-5xl">🔍</p>
          <p className="text-lg font-black text-neutral-900">المنتج غير موجود</p>
          <button onClick={() => navigate('/')}
            className="bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-black transition-colors">
            العودة للرئيسية
          </button>
        </div>
        <Footer />
      </div>
    )
  }

  const categorySlug = product.categoryId ? product.categoryId : ''

  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      <Navbar />

      {/* Breadcrumb */}
      <motion.nav
        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}
        className="px-3 sm:px-6 lg:px-10 py-3 flex items-center gap-1.5 text-xs text-gray-400 justify-end"
      >
        <span className="font-semibold text-neutral-700">{product.name}</span>
        <span className="text-gray-300">›</span>
        <span className="hover:text-neutral-700 transition-colors">{product.category}</span>
        <span className="text-gray-300">›</span>
        <Link to="/" className="hover:text-neutral-700 transition-colors">الرئيسية</Link>
      </motion.nav>

      {/* Main */}
      <motion.div variants={pageVariants} initial="hidden" animate="show" className="px-3 sm:px-6 lg:px-10 pb-24 lg:pb-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">

          {/* LEFT: Gallery */}
          <motion.div variants={slideLeft} className="w-full lg:w-[55%] flex gap-3">
            <div className="flex-1 relative">
              <div
                className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-100 aspect-square cursor-zoom-in shadow-sm"
                onMouseEnter={() => setZoom(true)} onMouseLeave={() => setZoom(false)} onMouseMove={handleMouseMove}
              >
                {displayImages.length > 0
                  ? <AnimatePresence mode="wait">
                      <motion.img
                        key={activeImg}
                        src={mainImgErr ? getImgFallback(product?.category) : (displayImages[activeImg] || getImgFallback(product?.category))}
                        alt={product.name}
                        onError={() => setMainImgErr(true)}
                        className="w-full h-full object-cover"
                        initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.35, ease: 'easeInOut' }}
                        style={zoom ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`, scale: 1.6 } : {}}
                      />
                    </AnimatePresence>
                  : <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <img src={getImgFallback(product?.category)} alt={product.name} className="w-full h-full object-cover opacity-60" />
                    </div>
                }

                {oldPrice && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, type: 'spring' }}
                    className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow"
                  >
                    -{Math.round((1 - price / oldPrice) * 100)}%
                  </motion.span>
                )}

                {displayImages.length > 1 && (<>
                  <button onClick={() => setActiveImg(i => (i - 1 + displayImages.length) % displayImages.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow flex items-center justify-center hover:bg-white transition-colors z-10">
                    <svg className="w-4 h-4 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
                  </button>
                  <button onClick={() => setActiveImg(i => (i + 1) % displayImages.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow flex items-center justify-center hover:bg-white transition-colors z-10">
                    <svg className="w-4 h-4 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {displayImages.map((_, i) => (
                      <motion.button key={i} onClick={() => setActiveImg(i)}
                        animate={{ width: i === activeImg ? 20 : 6, backgroundColor: i === activeImg ? '#18191d' : '#d1d5db' }}
                        transition={{ duration: 0.25 }} className="h-1.5 rounded-full" />
                    ))}
                  </div>
                </>)}
              </div>
            </div>

            {displayImages.length > 1 && (
              <div className="flex flex-col gap-2.5 w-16 sm:w-20 shrink-0">
                {displayImages.map((img, i) => (
                  <motion.button
                    key={i} onClick={() => setActiveImg(i)}
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    className={`rounded-xl sm:rounded-2xl overflow-hidden aspect-square bg-neutral-100 transition-all duration-200 ${activeImg === i ? 'ring-2 ring-neutral-900' : 'opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* RIGHT: Info */}
          <motion.div variants={slideRight} className="w-full lg:w-[45%] space-y-5">

            {/* Icons */}
            <motion.div variants={fadeUp} className="flex items-center gap-3 justify-end">
              <motion.button
                onClick={() => handleAddCart(false)}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.85 }}
                className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-500 hover:text-neutral-900 shadow-sm transition-colors"
                title="مشاركة"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </motion.button>
              <motion.button
                onClick={async () => {
                  const next = await toggleWishlist(liked)
                  if (typeof next === 'boolean') setLiked(next)
                }}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.75 }}
                animate={liked ? { backgroundColor: '#fee2e2' } : { backgroundColor: '#fff' }}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center shadow-sm transition-colors"
                title="المفضلة"
              >
                <motion.svg
                  className={`w-4 h-4 ${liked ? 'text-red-500' : 'text-gray-500'}`}
                  fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"
                  animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}
                >
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </motion.svg>
              </motion.button>
            </motion.div>

            {/* Title */}
            <motion.div variants={fadeUp} className="text-right space-y-2">
              <p className="text-xs text-gray-400 font-medium">{product.category}</p>
              <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 leading-tight">{product.name}</h1>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeUp} className="flex items-center gap-4 justify-end flex-wrap">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span>شوهد <strong className="text-amber-500">{product.views}</strong> مرة</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span>تم شراؤه <strong className="text-green-600">{product.sold}</strong> وحدة</span>
              </div>
              <StarRating value={product.rating} count={product.reviews} />
            </motion.div>

            {/* Stock */}
            <motion.div variants={fadeUp} className="text-right">
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                product.stock === 0 ? 'bg-red-100 text-red-600'
                : product.stock <= 5 ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
              }`}>
                {product.stock === 0 ? 'نفذ المخزون' : product.stock <= 5 ? `متبقي ${product.stock} فقط` : 'متوفر'}
              </span>
            </motion.div>

            {/* Description */}
            <motion.div variants={fadeUp} className="text-right">
              <p className="text-xs text-gray-500 leading-relaxed">
                {product.description || 'منتج أصلي بضمان الوكيل — التوصيل لكل محافظات مصر.'}
              </p>
            </motion.div>

            {/* Colors / Variants */}
            {colors.length > 0 && (
              <motion.div variants={fadeUp} className="space-y-2 text-right">
                <p className="text-xs font-bold text-neutral-700">
                  الاختيار: <span className="font-normal text-gray-500">{colors[selectedColor]?.label}</span>
                </p>
                <div className="flex items-center gap-2.5 justify-end flex-wrap">
                  {colors.map((c, i) => (
                    <motion.button
                      key={c.variantId || i}
                      onClick={() => setSelectedColor(i)}
                      whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}
                      animate={selectedColor === i
                        ? { scale: 1.2, boxShadow: `0 0 0 3px white, 0 0 0 5px ${c.hex}` }
                        : { scale: 1, boxShadow: '0 0 0 0px transparent' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                      className="w-7 h-7 rounded-full border border-white/30 shadow-md"
                      style={{ backgroundColor: c.hex }}
                      aria-label={c.label}
                      title={c.label}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Price + Qty */}
            <motion.div variants={fadeUp} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-0 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <motion.button onClick={() => setQty(q => Math.max(1, q - 1))} whileTap={{ scale: 0.85 }} disabled={qty <= 1}
                  className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-gray-200 transition-colors disabled:opacity-30 text-lg font-bold">−</motion.button>
                <motion.span key={qty}
                  initial={{ scale: 1.3, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400 }}
                  className="w-10 text-center text-sm font-bold text-neutral-900 tabular-nums">{qty}</motion.span>
                <motion.button onClick={() => setQty(q => q + 1)} whileTap={{ scale: 0.85 }}
                  className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-gray-200 transition-colors text-lg font-bold">+</motion.button>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-2 justify-end">
                  <motion.p key={qty} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    className="text-2xl sm:text-3xl font-black text-neutral-900">
                    {totalPrice.toLocaleString('ar-EG')} جم
                  </motion.p>
                  {oldPrice && <p className="text-sm text-gray-400 line-through">{(oldPrice * qty).toLocaleString('ar-EG')}</p>}
                </div>
                <p className="text-[10px] text-gray-400">شامل خدمة التركيب {bundleChecked ? `+ ${bundlePrice.toLocaleString('ar-EG')} جم` : '(غير مضافة)'}</p>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <motion.button
                onClick={() => handleAddCart(false)}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                animate={cartAdded ? { backgroundColor: '#16a34a' } : { backgroundColor: '#18191d' }}
                transition={{ duration: 0.2 }}
                className="w-12 h-12 rounded-full text-white flex items-center justify-center shadow-lg shrink-0"
                title="أضف للسلة"
              >
                <AnimatePresence mode="wait">
                  {cartAdded
                    ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-base">✓</motion.span>
                    : <motion.svg key="cart" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                        <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                      </motion.svg>
                  }
                </AnimatePresence>
              </motion.button>

              <motion.button
                onClick={() => handleAddCart(true)}
                disabled={product.stock === 0}
                whileHover={{ scale: 1.02, backgroundColor: '#000' }} whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                className="flex-1 h-12 bg-[#18191d] text-white font-bold text-sm rounded-full shadow-lg flex items-center justify-center gap-2 disabled:opacity-40">
                <span>{product.stock === 0 ? 'غير متوفر حالياً' : 'اشتري الآن'}</span>
                <motion.span whileHover={{ x: -3 }} transition={{ type: 'spring', stiffness: 400 }}
                  className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">←</motion.span>
              </motion.button>
            </motion.div>

            {/* Buy together */}
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
              <h3 className="text-sm font-black text-neutral-900 text-right">غالباً ما يتم شراء الاثنين معا</h3>
              <div className="flex items-center gap-3 justify-between">
                {/* Bundle */}
                <div className="flex flex-col items-center gap-1">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 relative">
                    <div className="w-full h-full flex items-center justify-center text-[9px] font-bold text-gray-400 text-center px-1">خدمة<br />التركيب</div>
                    <motion.button
                      onClick={() => setBundleChecked(!bundleChecked)}
                      animate={bundleChecked ? { backgroundColor: '#18191d' } : { backgroundColor: '#e5e7eb' }}
                      whileTap={{ scale: 0.85 }}
                      className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                    >
                      {bundleChecked && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-white text-[8px] font-bold">✓</motion.span>}
                    </motion.button>
                  </div>
                  <p className="text-[10px] font-bold text-neutral-700">{installService.label}</p>
                  <p className="text-[11px] font-black text-neutral-900">{bundlePrice.toLocaleString('ar-EG')} جم</p>
                </div>

                <span className="text-gray-300 font-black text-lg">+</span>

                {/* Product mini */}
                <div className="flex flex-col items-center gap-1">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-100">
                    {displayImages[0]
                      ? <img src={displayImages[0]} alt={product.name} className="w-full h-full object-cover" />
                      : <img src={getImgFallback(product?.category)} alt={product.name} className="w-full h-full object-cover opacity-60" />}
                  </div>
                  <p className="text-[10px] font-bold text-neutral-700 truncate max-w-[80px]">{product.name}</p>
                  <p className="text-[11px] font-black text-neutral-900">{(price * qty).toLocaleString('ar-EG')} جم</p>
                </div>

                {/* Total */}
                <div className="text-left space-y-1">
                  <p className="text-[10px] text-gray-400">الإجمالي للاثنين</p>
                  <p className="text-sm font-black text-green-600">{totalPrice.toLocaleString('ar-EG')} جم</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <motion.section ref={relatedRef} className="mt-12 space-y-5">
            <motion.h2
              initial={{ opacity: 0, y: 16 }} animate={relatedInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }}
              className="text-xl md:text-2xl font-black text-neutral-900 text-right"
            >
              منتجات ذات صلة
            </motion.h2>
            <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1">
              {related.map((p, i) => (
                <RelatedCard
                  key={p.id}
                  product={p}
                  index={i}
                  onAdd={{
                    add:    () => addItem(p),
                    navigate: () => navigate(`/product/${encodeURIComponent(p.slug || p.id)}`),
                  }}
                />
              ))}
            </div>
          </motion.section>
        )}
      </motion.div>

      <Footer />

      {/* ── Sticky Buy Bar — mobile only ─────────────────────────── */}
      {!loading && product && product.stock !== 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 180, damping: 22 }}
          className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-white/96 backdrop-blur-md border-t border-gray-100 shadow-2xl px-4 py-3"
        >
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            {/* Product mini info */}
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
              <img
                src={displayImages[0] || getImgFallback(product.category)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0 text-right">
              <p className="text-xs font-black text-neutral-900 truncate">{product.name}</p>
              <p className="text-xs font-bold text-neutral-700">
                {totalPrice.toLocaleString('ar-EG')} جم
              </p>
            </div>

            {/* Qty */}
            <div className="flex items-center gap-0.5 bg-gray-100 rounded-full border border-gray-200 shrink-0">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-gray-200 rounded-full font-bold text-sm">−</button>
              <span className="w-6 text-center text-xs font-black tabular-nums">{qty}</span>
              <button onClick={() => setQty(q => q + 1)}
                className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-gray-200 rounded-full font-bold text-sm">+</button>
            </div>

            {/* Buy */}
            <motion.button
              onClick={() => handleAddCart(true)}
              whileTap={{ scale: 0.96 }}
              animate={cartAdded ? { backgroundColor: '#16a34a' } : { backgroundColor: '#18191d' }}
              transition={{ duration: 0.2 }}
              className="h-11 px-5 text-white font-black text-sm rounded-2xl flex items-center gap-2 shadow-lg shrink-0"
            >
              <AnimatePresence mode="wait">
                {cartAdded
                  ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="text-base">✓</motion.span>
                  : <motion.span key="cart" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                      </svg>
                    </motion.span>
                }
              </AnimatePresence>
              {cartAdded ? 'تمت الإضافة' : 'اشتري'}
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
