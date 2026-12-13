import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

/**
 * قلب المفضلة الحقيقي:
 * - لو مش مسجل → يوديه لصفحة الحساب يسجل الأول
 * - لو مسجل → POST /account/wishlist/:productId أو DELETE حسب الحالة
 *
 * الاستخدام:
 *   const { toggle, liked } = useWishlist(product)
 */
export function useWishlist(product) {
  const navigate = useNavigate()

  const initial = !!(product?.isInWishlist)

  const toggle = useCallback(async (currentlyLiked) => {
    const token = localStorage.getItem('customer_token')
    const productId = product?.id

    if (!token || !productId) {
      navigate('/account')
      return currentlyLiked
    }

    const next = currentlyLiked == null ? !initial : !currentlyLiked
    try {
      if (next) {
        await api.post(`/account/wishlist/${productId}`)
      } else {
        await api.delete(`/account/wishlist/${productId}`)
      }
    } catch (e) {
      console.warn('wishlist toggle failed:', e.message)
      return currentlyLiked // رجّع الحالة القديمة لو فشل
    }
    return next
  }, [product?.id, initial, navigate]) // eslint-disable-line

  return { toggle, liked: initial }
}

// نسخة نافبار/عامة بدون منتج معيّن — للسماح بالتنقل للحساب لو مش مسجل
export function requireLoginOr(navigate, fallback) {
  if (!localStorage.getItem('customer_token')) {
    navigate('/account')
    return true
  }
  return false
}
