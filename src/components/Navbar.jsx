import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api, { mapProduct } from '../lib/api'

// ── Icons ─────────────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const UserIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const CartIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const ChevronDown = () => (
  <svg className="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </svg>
)

// ── Nav links data (fallback — بيتم استبدالها بالـ categories الحقيقية من الـ API) ──

const DROPDOWN_LINKS = {
  electrical: [],
  sanitary: [],
}

// ── Search Overlay ────────────────────────────────────────────────────────────

function SearchOverlay({ onClose }) {
  const [query, setQuery]           = useState('')
  const [suggestions, setSuggestions] = useState([])
  const navigate  = useNavigate()
  const inputRef  = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  // اقتراحات حقيقية من الـ API
  useEffect(() => {
    api.get('/products?limit=8&sort=soldCount&dir=desc')
      .then(res => {
        setSuggestions((res.data || []).map(p => ({
          text: p.nameAr,
          slug: p.slug,
          price: Number(p.price),
          isProduct: true,
        })))
      })
      .catch(() => setSuggestions([]))
  }, [])

  const filtered = query.trim()
    ? suggestions.filter(s => (s.text || '').includes(query))
    : suggestions

  const goProduct = (s) => {
    navigate(`/product/${encodeURIComponent(s.slug)}`)
    onClose()
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        {/* Input */}
        <form onSubmit={handleSearch} className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <button type="submit" className="text-gray-400 hover:text-neutral-900 transition-colors shrink-0">
            <SearchIcon />
          </button>
          <input
            ref={inputRef}
            type="text"
            dir="rtl"
            placeholder="ابحث عن منتج..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 text-sm text-right outline-none placeholder:text-gray-300 text-neutral-900"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="text-gray-400 hover:text-gray-600 shrink-0 text-xs">✕</button>
          )}
        </form>

        {/* Suggestions */}
        <div className="py-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">لا توجد نتائج</p>
          ) : (
            filtered.map((s, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => goProduct(s)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-right"
              >
                <span className="text-[10px] text-gray-400 font-mono shrink-0">
                  {s.price ? `${s.price.toLocaleString('ar-EG')} جم` : ''}
                </span>
                <span className="text-sm text-neutral-700 flex-1">{s.text}</span>
                <svg className="w-3.5 h-3.5 text-gray-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                </svg>
              </motion.button>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Language Modal ────────────────────────────────────────────────────────────

function LangModal({ onClose }) {
  const [selected, setSelected] = useState('ar')

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="relative z-10 bg-white rounded-2xl shadow-2xl p-5 w-72 space-y-4">
        <h3 className="text-sm font-black text-neutral-900 text-right">اختر اللغة</h3>
        <div className="space-y-2">
          {[
            { code: 'ar', label: 'العربية', flag: '🇪🇬' },
            { code: 'en', label: 'English', flag: '🇬🇧' },
          ].map(lang => (
            <motion.button key={lang.code} onClick={() => setSelected(lang.code)}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              animate={selected === lang.code ? { backgroundColor: '#18191d', color: '#fff' } : { backgroundColor: '#f9fafb', color: '#374151' }}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors">
              <span className="text-sm font-bold">{lang.label}</span>
              <span>{lang.flag}</span>
            </motion.button>
          ))}
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={onClose}
          className="w-full h-10 bg-[#18191d] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors">
          تأكيد
        </motion.button>
      </motion.div>
    </motion.div>
  )
}

// ── Main Navbar ───────────────────────────────────────────────────────────────

export default function Navbar() {
  const navigate   = useNavigate()
  const location   = useLocation()
  const { count }  = useCart()
  const { user }   = useAuth()

  const [menuOpen,    setMenuOpen]    = useState(false)
  const [dropdown,    setDropdown]    = useState(null)
  const [scrolled,    setScrolled]    = useState(false)
  const [showSearch,  setShowSearch]  = useState(false)
  const [showLang,    setShowLang]    = useState(false)
  const [lang,        setLang]        = useState('Ar')

  // ── Categories + root slug من الـ API ────────────────────────────────────
  const [links, setLinks]             = useState(DROPDOWN_LINKS)
  const [rootLabels, setRootLabels]   = useState({ electrical: 'الأجهزة الكهربائية', sanitary: 'المنتجات الصحية' })
  const [firstRootSlug, setFirstRootSlug] = useState('')

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        const roots = res.data || []
        if (roots.length === 0) return
        const electrical = []
        const sanitary    = []
        const labels      = { ...rootLabels }
        roots.forEach(r => {
          const key = (r.nameAr || '').includes('صحي') ? 'sanitary' : 'electrical'
          labels[key] = r.nameAr
          const children = (r.children || []).map(ch => ({ label: ch.nameAr, slug: ch.slug }))
          if (key === 'sanitary') sanitary.push(...children)
          else electrical.push(...children)
        })
        setLinks({ electrical, sanitary })
        setRootLabels(labels)
        setFirstRootSlug(roots[0]?.slug || '')
      })
      .catch(() => {})
  }, []) // eslint-disable-line

  const mobileLinks = [
    { label: 'الرئيسية', to: '/' },
    ...links.electrical.slice(0, 2).map(l => ({ label: l.label, to: `/category/${encodeURIComponent(l.slug)}` })),
    ...links.sanitary.slice(0, 2).map(l => ({ label: l.label, to: `/category/${encodeURIComponent(l.slug)}` })),
    { label: 'العروض', to: `/category/${encodeURIComponent(firstRootSlug)}?discount=true` },
  ]

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = () => setDropdown(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [])

  // Close search/lang on route change
  useEffect(() => { setShowSearch(false); setShowLang(false) }, [location.pathname])

  return (
    <>
      <header className="sticky top-0 z-50 px-3 sm:px-6 lg:px-10 py-2.5 sm:py-3">
        <motion.nav
          animate={{
            backgroundColor: scrolled ? '#0f1013' : '#18191d',
            boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.35)' : '0 2px 12px rgba(0,0,0,0.15)',
          }}
          transition={{ duration: 0.3 }}
          className="bg-[#18191d] text-white rounded-2xl px-3 sm:px-4 md:px-5 py-2.5 sm:py-3 flex items-center justify-between relative"
        >
          {/* Logo */}
          <div className="flex items-center gap-4 sm:gap-6">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/" className="text-xl sm:text-2xl font-extrabold tracking-wide text-white">Musc</Link>
            </motion.div>

            {/* Desktop nav */}
            <ul className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-gray-300">
              {/* الرئيسية */}
              <motion.li initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
                <Link to="/" className="relative hover:text-white transition-colors group">
                  الرئيسية
                  <span className="absolute -bottom-0.5 right-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300 rounded-full" />
                </Link>
              </motion.li>

              {/* الأجهزة الكهربائية */}
              <motion.li className="relative" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07 }}>
                <button onClick={(e) => { e.stopPropagation(); setDropdown(d => d === 'electrical' ? null : 'electrical') }}
                  className="flex items-center gap-1 hover:text-white transition-colors focus:outline-none">
                  <span>{rootLabels.electrical}</span>
                  <motion.span animate={{ rotate: dropdown === 'electrical' ? 180 : 0 }} transition={{ duration: 0.2 }} className="inline-flex">
                    <ChevronDown />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {dropdown === 'electrical' && (
                    <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.18 }}
                      onClick={e => e.stopPropagation()}
                      className="absolute top-full right-0 mt-2 w-40 bg-[#18191d] rounded-2xl shadow-2xl border border-neutral-700 py-2 z-50">
                      {links.electrical.map((item, i) => (
                        <motion.div key={item.slug} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                          <Link to={`/category/${item.slug}`} onClick={() => setDropdown(null)}
                            className="block px-4 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition-colors rounded-xl mx-1">
                            {item.label}
                          </Link>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>

              {/* المنتجات الصحية */}
              <motion.li className="relative" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}>
                <button onClick={(e) => { e.stopPropagation(); setDropdown(d => d === 'sanitary' ? null : 'sanitary') }}
                  className="flex items-center gap-1 hover:text-white transition-colors focus:outline-none">
                  <span>{rootLabels.sanitary}</span>
                  <motion.span animate={{ rotate: dropdown === 'sanitary' ? 180 : 0 }} transition={{ duration: 0.2 }} className="inline-flex">
                    <ChevronDown />
                  </motion.span>
                </button>
                <AnimatePresence>
                  {dropdown === 'sanitary' && (
                    <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.18 }}
                      onClick={e => e.stopPropagation()}
                      className="absolute top-full right-0 mt-2 w-44 bg-[#18191d] rounded-2xl shadow-2xl border border-neutral-700 py-2 z-50">
                      {links.sanitary.map((item, i) => (
                        <motion.div key={item.slug} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                          <Link to={`/category/${item.slug}`} onClick={() => setDropdown(null)}
                            className="block px-4 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition-colors rounded-xl mx-1">
                            {item.label}
                          </Link>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>

              {/* العروض — صفحة التخفيضات */}
              <motion.li initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.21 }}>
                <Link to={`/category/${encodeURIComponent(firstRootSlug)}?discount=true`} className="relative hover:text-white transition-colors group">
                  العروض
                  <span className="absolute -bottom-0.5 right-0 w-0 h-0.5 bg-white group-hover:w-full transition-all duration-300 rounded-full" />
                </Link>
              </motion.li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3 text-gray-300 text-sm">
            {/* Language toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setShowLang(true)}
              className="flex items-center gap-1 hover:text-white transition-colors text-xs font-semibold px-2 py-1 rounded"
            >
              <ChevronDown /><span>{lang}</span>
            </motion.button>

            {/* Search */}
            <motion.button aria-label="بحث"
              onClick={() => setShowSearch(true)}
              className="hover:text-white transition-colors p-1"
              whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
              <SearchIcon />
            </motion.button>

            {/* Account */}
            <motion.button aria-label="حساب المستخدم"
              onClick={() => navigate('/account')}
              className="hover:text-white transition-colors p-1"
              whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
              <UserIcon />
            </motion.button>

            {/* Cart with real count */}
            <motion.button aria-label="سلة المشتريات"
              onClick={() => navigate('/cart')}
              className="hover:text-white transition-colors p-1 relative"
              whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
              <CartIcon />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -top-1 -left-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center"
                  >
                    {count > 9 ? '9+' : count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Mobile hamburger */}
            <motion.button className="md:hidden hover:text-white p-1" onClick={() => setMenuOpen(!menuOpen)} whileTap={{ scale: 0.9 }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {menuOpen
                  ? <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                  : <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
                }
              </svg>
            </motion.button>
          </div>
        </motion.nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden bg-[#18191d] text-white rounded-2xl mt-2 shadow-lg"
            >
              <div className="px-4 py-4 space-y-1">
                {/* Mobile search input */}
                <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 mb-3"
                  onClick={() => { setMenuOpen(false); setShowSearch(true) }}>
                  <SearchIcon />
                  <span className="text-xs text-gray-400">ابحث عن منتج...</span>
                </div>

                {mobileLinks.map((link, i) => (
                  <motion.div key={link.label} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                    <Link to={link.to}
                      className="block px-3 py-2.5 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium"
                      onClick={() => setMenuOpen(false)}>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {showSearch && <SearchOverlay onClose={() => setShowSearch(false)} />}
      </AnimatePresence>

      {/* Language Modal */}
      <AnimatePresence>
        {showLang && <LangModal onClose={() => setShowLang(false)} />}
      </AnimatePresence>
    </>
  )
}
