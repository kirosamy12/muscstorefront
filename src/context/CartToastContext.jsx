import { createContext, useContext, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { getImgFallback } from '../components/ProductCard'

const CartToastContext = createContext(null)

function CartToastItem({ toast, onDismiss }) {
  const navigate = useNavigate()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 60, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-3 flex items-center gap-3 w-72 sm:w-80 max-w-[calc(100vw-2rem)]"
    >
      {/* Product image */}
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
        <img
          src={toast.image || getImgFallback(toast.category)}
          alt={toast.name}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = getImgFallback(toast.category) }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 text-right">
        <p className="text-[10px] text-gray-400 font-medium">تمت الإضافة للسلة ✓</p>
        <p className="text-xs font-bold text-neutral-900 truncate">{toast.name}</p>
        <p className="text-xs text-neutral-600 font-black">{Number(toast.price || 0).toLocaleString('ar-EG')} جم</p>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-1.5 shrink-0">
        <button
          onClick={() => { navigate('/cart'); onDismiss(toast.id) }}
          className="text-[10px] font-black bg-[#18191d] text-white px-3 py-1.5 rounded-lg hover:bg-black transition-colors whitespace-nowrap"
        >
          عرض السلة ←
        </button>
        <button
          onClick={() => onDismiss(toast.id)}
          className="text-[10px] font-semibold text-gray-400 hover:text-gray-600 text-center transition-colors"
        >
          متابعة
        </button>
      </div>
    </motion.div>
  )
}

export function CartToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((product) => {
    const id = Date.now()
    const toast = {
      id,
      name:     product.name || product.nameAr || '',
      price:    product.price,
      image:    product.image || product.mainImage || '',
      category: product.category || '',
    }
    setToasts(prev => [toast, ...prev].slice(0, 3))   // max 3 toasts
    // auto-dismiss بعد 4 ثواني
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <CartToastContext.Provider value={{ show }}>
      {children}

      {/* Toast container — bottom-right desktop / bottom-center mobile */}
      <div className="fixed bottom-24 lg:bottom-6 left-1/2 lg:left-auto -translate-x-1/2 lg:translate-x-0 lg:right-5 z-[9999] flex flex-col gap-2.5 items-center lg:items-end pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map(t => (
            <div key={t.id} className="pointer-events-auto">
              <CartToastItem toast={t} onDismiss={dismiss} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </CartToastContext.Provider>
  )
}

export function useCartToast() {
  const ctx = useContext(CartToastContext)
  if (!ctx) throw new Error('useCartToast must be used inside CartToastProvider')
  return ctx
}
