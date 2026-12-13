import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../lib/api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const INSTALL_SERVICE = { label: 'خدمة التركيب', price: 300 }

export function CartProvider({ children }) {
  const { user } = useAuth()

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('musc_cart')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem('musc_cart', JSON.stringify(items))
  }, [items])

  // ── Actions (محلية دايماً — سريعة وبتشتغل offline) ────────────────────────

  const addItem = (product, qty = 1, opts = {}) => {
    setItems(prev => {
      const variantId = opts.variantId ?? null
      const color     = opts.color ?? 0
      const addon     = opts.addon ?? null
      const key = `${product.id}-${variantId ?? 'base'}-${color}`
      const existing = prev.find(i => i.key === key)
      if (existing) {
        return prev.map(i => i.key === key
          ? { ...i, qty: i.qty + qty, addon: addon ?? i.addon } : i)
      }
      return [...prev, {
        key,
        productId: product.id,
        variantId,
        name:      product.name || product.nameAr,
        price:     typeof product.price === 'number' ? product.price : Number(product.price) || 0,
        image:     product.image || product.mainImage || product.images?.[0] || '',
        category:  product.category || '',
        color,
        colorLabel: opts.colorLabel ?? null,
        qty,
        addon,
      }]
    })
  }

  const removeItem = (key) => setItems(prev => prev.filter(i => i.key !== key))

  const updateQty = (key, qty) => {
    if (qty <= 0) { removeItem(key); return }
    setItems(prev => prev.map(i => i.key === key ? { ...i, qty } : i))
  }

  const updateAddon = (key, addon) => {
    setItems(prev => prev.map(i => i.key === key ? { ...i, addon } : i))
  }

  const clearCart = () => setItems([])

  // ── Server sync ────────────────────────────────────────────────────────────
  // السلة المعروضة محلية، لكن الطلب بيتعمل من سلة الـ DB —
  // فبنرفع نسخة الـ cart للسيرفر قبل الـ checkout (وعند تسجيل الدخول).

  const pushCartToServer = useCallback(async () => {
    // امسح سلة السيرفر القديمة وارفع الحالية بالكامل
    try { await api.delete('/cart') } catch {}

    for (const item of items) {
      try {
        await api.post('/cart/items', {
          productId:    item.productId,
          variantId:    item.variantId ?? null,
          qty:          item.qty,
          addonActive:  !!(item.addon && item.addon.active),
        })
      } catch (e) {
        // منتج مش متاح مثلاً — نكمل الباقي
        console.warn('cart sync item failed:', e.message)
      }
    }
  }, [items])

  useEffect(() => {
    // عند تسجيل الدخول — ارفع السلة المحلية للسيرفر
    if (user && items.length > 0) {
      pushCartToServer().catch(() => {})
    }
  }, [user]) // eslint-disable-line

  // ── Computed ────────────────────────────────────────────────────────────────

  const count    = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => {
    const addon = i.addon?.active ? (i.addon.price || INSTALL_SERVICE.price) : 0
    return s + i.price * i.qty + addon
  }, 0)

  return (
    <CartContext.Provider value={{
      items, count, subtotal,
      addItem, removeItem, updateQty, updateAddon, clearCart,
      pushCartToServer, installService: INSTALL_SERVICE,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
