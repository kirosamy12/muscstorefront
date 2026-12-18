import axios from 'axios'

// ── Base URL: Vercel في الـ production، localhost في الـ development ──────────
const BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV ? 'http://localhost:3000/api' : 'https://muscback-64rn.vercel.app/api')

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('customer_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errData = error.response?.data?.error
    const msg = errData?.message || 'حدث خطأ، حاول مرة أخرى'

    // 401 للعميل = مش مسجل — مش بنعمل redirect، بنسكت فقط
    if (error.response?.status === 401) {
      localStorage.removeItem('customer_token')
      localStorage.removeItem('customer_user')
      localStorage.removeItem('customer_refresh')
    }

    if (errData) {
      console.error('API Error:', {
        status: error.response?.status,
        code:   errData.code,
        message: msg,
        url:    error.config?.url,
      })
    }

    const err = new Error(msg)
    err.apiCode = errData?.code
    return Promise.reject(err)
  }
)

// ── Mapping helpers للمنتجات اللي جاية من الـ backend ────────────────────────

export function mapProduct(p) {
  return {
    id:         p.id,
    slug:       p.slug,
    name:       p.nameAr,
    category:   p.category?.nameAr || p.categoryName || '',
    categoryId: p.categoryId,
    price:      Number(p.price),
    oldPrice:   p.oldPrice != null ? Number(p.oldPrice) : null,
    discount:   p.discountPct ? `وفر ${p.discountPct}%` : (p.oldPrice ? 'عرض خاص' : null),
    image:      p.mainImage || p.images?.[0]?.url || p.url || '',
    images:     p.images?.map(i => i.url) || [],
    stock:      p.stock,
    sold:       p.soldCount ?? 0,
    views:      p.viewCount ?? 0,
    description: p.description || '',
    rating:     4.5,
    reviews:    Math.max(1, Math.round((p.soldCount ?? 4) / 2)),
    variantGroups: p.variantGroups || [],
    isInWishlist: p.isInWishlist ?? false,
  }
}

export default api
