import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

// ─── Constants ────────────────────────────────────────────────────────────────

const ORDER_STATUS_LABELS = {
  PENDING:   { label: 'قيد المعالجة', cls: 'text-blue-500'   },
  CONFIRMED: { label: 'مؤكد',         cls: 'text-purple-500'  },
  PREPARING: { label: 'جاري التحضير', cls: 'text-amber-500'  },
  SHIPPED:   { label: 'جاري الشحن',   cls: 'text-orange-500'  },
  DELIVERED: { label: 'تم التوصيل',   cls: 'text-green-500'  },
  CANCELLED: { label: 'ملغي',         cls: 'text-red-500'    },
  REFUNDED:  { label: 'مسترد',        cls: 'text-gray-500'   },
}

const PAYMENT_LABELS = {
  CASH: 'كاش عند الاستلام', CARD: 'بطاقة', WALLET: 'محفظة', INSTALMENT: 'تقسيط',
}

const GOVS = ['القاهرة','الجيزة','الإسكندرية','المنصورة','طنطا','أسيوط','الأقصر','أسوان','بورسعيد','السويس','الإسماعيلية','سوهاج','الدقهلية','الشرقية','المنوفية']

const NAV = [
  { id: 'profile',   label: 'بياناتي'   },
  { id: 'orders',    label: 'طلباتي'    },
  { id: 'addresses', label: 'عناويني'  },
  { id: 'wishlist',  label: 'المفضلة'  },
]

// ─── OTP Login Card (زي بتاع الـ checkout) ──────────────────────────────────

function LoginCard() {
  const { sendOtp, verifyOtp } = useAuth()
  const [phone, setPhone]     = useState('')
  const [digits, setDigits]   = useState(['','','','','',''])
  const [stage, setStage]     = useState('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [devOtp, setDevOtp]   = useState(null)
  const [seconds, setSeconds] = useState(0)
  const inputRefs = Array.from({ length: 6 }, () => useRef(null)) // eslint-disable-line

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  useEffect(() => {
    if (stage === 'code') setTimeout(() => inputRefs[0].current?.focus(), 100)
  }, [stage]) // eslint-disable-line

  const handleDigit = (i, val) => {
    const v = val.replace(/\D/g, '').slice(-1)
    const next = [...digits]; next[i] = v; setDigits(next); setError('')
    if (v && i < 5) inputRefs[i + 1].current?.focus()
    if (!v && i > 0) inputRefs[i - 1].current?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputRefs[i - 1].current?.focus()
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = [...digits]
    for (let j = 0; j < 6; j++) next[j] = text[j] || ''
    setDigits(next)
    inputRefs[Math.min(text.length, 5)].current?.focus()
  }

  const handleSend = async () => {
    if (!/^01[0-9]{9}$/.test(phone)) { setError('اكتب رقم موبايل صحي (01xxxxxxxxx)'); return }
    setError(''); setLoading(true)
    try {
      const res = await sendOtp(phone)
      setStage('code'); setSeconds(res?.expiresIn || 300)
      if (res?.otp) {
        setDevOtp(res.otp)
        const d = String(res.otp).split('').slice(0, 6)
        setDigits(d.concat(Array(6 - d.length).fill('')))
      }
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  const handleVerify = async () => {
    const code = digits.join('')
    if (code.length < 6) { setError('اكتب الكود كامل'); return }
    setError(''); setLoading(true)
    try { await verifyOtp(phone, code) }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 space-y-5 max-w-sm mx-auto mt-8">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 bg-[#18191d] text-white rounded-2xl flex items-center justify-center mx-auto text-xl font-black">M</div>
        <h1 className="text-xl font-black text-neutral-900">حسابي</h1>
        <p className="text-xs text-gray-400">سجّل دخول برقم موبايلك لمتابعة طلباتك</p>
      </div>

      {stage === 'phone' ? (
        <div className="space-y-3">
          <input type="tel" dir="ltr" value={phone}
            onChange={e => { setPhone(e.target.value); setError('') }}
            placeholder="01xxxxxxxxx"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-left focus:outline-none focus:ring-2 focus:ring-neutral-900" />
          <button onClick={handleSend} disabled={loading}
            className="w-full h-11 bg-[#18191d] text-white font-bold text-sm rounded-xl hover:bg-black disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? 'جاري الإرسال...' : 'أرسل كود التأكيد'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {devOtp && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-xs text-blue-800 text-center">
              كود الاختبار: <span className="font-black font-mono tracking-widest">{devOtp}</span>
            </div>
          )}

          {/* 6 OTP boxes */}
          <div className="flex gap-2 justify-center" dir="ltr" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input key={i} ref={inputRefs[i]}
                type="text" inputMode="numeric" maxLength={1}
                value={d}
                onChange={e => handleDigit(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`w-11 h-12 text-center text-lg font-black border-2 rounded-xl focus:outline-none transition-all ${
                  d ? 'border-neutral-900 bg-neutral-50' : 'border-gray-200 focus:border-neutral-900'
                }`}
              />
            ))}
          </div>

          <button onClick={handleVerify} disabled={loading || digits.join('').length < 6}
            className="w-full h-11 bg-[#18191d] text-white font-bold text-sm rounded-xl hover:bg-black disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
            {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {loading ? 'جاري التحقق...' : 'تأكيد الدخول'}
          </button>

          <div className="flex items-center justify-between text-xs">
            <button onClick={() => { setStage('phone'); setDigits(['','','','','','']); setDevOtp(null) }}
              className="text-gray-400 hover:text-neutral-700 font-semibold">تغيير الرقم</button>
            {seconds > 0
              ? <span className="text-gray-400">ينتهي {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>
              : <button onClick={handleSend} className="text-blue-500 hover:text-blue-700 font-semibold">إعادة إرسال</button>
            }
          </div>
        </div>
      )}

      {error && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-red-50 border border-red-200 rounded-xl px-4 py-2 text-xs text-red-600 font-semibold text-right">
          {error}
        </motion.p>
      )}
    </motion.div>
  )
}

// ─── Sections ─────────────────────────────────────────────────────────────────

function ProfileSection() {
  const { user, updateUser, logout } = useAuth()
  const [form,    setForm]    = useState({ name: user?.name || '', email: user?.email || '' })
  const [saving,  setSaving]  = useState(false)
  const [msg,     setMsg]     = useState('')

  const save = async () => {
    setSaving(true); setMsg('')
    try {
      const res = await api.put('/account/me', form)
      updateUser(res.data)
      setMsg('تم حفظ بياناتك ✓')
    } catch (e) { setMsg(e.message) } finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <h3 className="text-sm font-black text-neutral-900 text-right">البيانات الشخصية</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-neutral-700 text-right mb-1.5">الاسم</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} dir="rtl"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-neutral-900" />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-700 text-right mb-1.5">البريد الإلكتروني</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-neutral-900" />
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-700 text-right mb-1.5">رقم الموبايل</label>
            <input value={user?.phone || ''} disabled dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-left bg-gray-50 text-gray-400" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <button onClick={save} disabled={saving}
            className="bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-black disabled:opacity-60 transition-colors">
            {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
          </button>
          {msg && <p className="text-[11px] font-semibold text-green-600 text-right">{msg}</p>}
        </div>
      </div>

      <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4 flex items-center justify-between">
        <button onClick={logout}
          className="bg-red-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-red-600 transition-colors">
          تسجيل الخروج
        </button>
        <p className="text-xs text-red-500 font-bold">إنهاء الجلسة على هذا الجهاز</p>
      </div>
    </div>
  )
}

function OrdersSection() {
  const [orders,   setOrders]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/account/orders')
      .then(res => setOrders(res.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 text-sm animate-pulse">جاري تحميل الطلبات...</div>

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 py-12 flex flex-col items-center gap-3">
        <p className="text-4xl">📦</p>
        <p className="text-sm font-bold text-neutral-900">مفيش طلبات لسه</p>
        <Link to="/" className="bg-[#18191d] text-white text-xs font-bold px-5 py-2 rounded-full hover:bg-black transition-colors">
          ابدأ التسوق
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {orders.map((o, i) => {
        const st = ORDER_STATUS_LABELS[o.status] || ORDER_STATUS_LABELS.PENDING
        return (
          <motion.div key={o.id}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${st.cls}`}>{st.label}</span>
              <p className="text-sm font-black text-neutral-900 font-mono">{o.orderNumber}</p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-400">
              <span>{PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}</span>
              <span>{new Date(o.createdAt).toLocaleDateString('ar-EG')}</span>
            </div>
            {o.items?.[0] && (
              <div className="flex items-center gap-3 border-t border-gray-50 pt-2">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 shrink-0">
                  {o.items[0].image
                    ? <img src={o.items[0].image} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full" />}
                </div>
                <div className="flex-1 text-right">
                  <p className="text-xs font-bold text-neutral-800 truncate">{o.items[0].productName}</p>
                  <p className="text-[10px] text-gray-400">× {o.items[0].qty}</p>
                </div>
                <p className="text-sm font-black text-neutral-900 shrink-0">{Number(o.total).toLocaleString('ar-EG')} جم</p>
              </div>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

function AddressesSection() {
  const [addresses, setAddresses] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [showForm,  setShowForm]   = useState(false)
  const [form,      setForm]       = useState({ label: 'المنزل', firstName: '', lastName: '', phone: '', gov: 'القاهرة', city: '', address: '', isDefault: false })
  const [saving,    setSaving]     = useState(false)
  const [error,     setError]      = useState('')

  const fetchList = () => api.get('/account/addresses')
    .then(res => setAddresses(res.data || []))
    .catch(() => setAddresses([]))

  useEffect(() => {
    fetchList().finally(() => setLoading(false))
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addAddress = async () => {
    if (!form.firstName.trim() || !/^01[0-9]{9}$/.test(form.phone) || !form.address.trim()) {
      setError('الاسم والرقم والعنوان مطلوبين')
      return
    }
    setError(''); setSaving(true)
    try {
      await api.post('/account/addresses', form)
      setForm({ label: 'المنزل', firstName: '', lastName: '', phone: '', gov: 'القاهرة', city: '', address: '', isDefault: false })
      setShowForm(false)
      fetchList()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }

  const removeAddress = async (id) => {
    try { await api.delete(`/account/addresses/${id}`); fetchList() }
    catch (e) { alert(e.message) }
  }

  const setDefault = async (id) => {
    try { await api.patch(`/account/addresses/${id}/set-default`); fetchList() }
    catch (e) { alert(e.message) }
  }

  const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-neutral-900 bg-white'

  if (loading) return <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 text-sm animate-pulse">جاري تحميل العناوين...</div>

  return (
    <div className="space-y-3">
      {addresses.map((a, i) => (
        <motion.div key={a.id}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {!a.isDefault && (
                <button onClick={() => setDefault(a.id)} className="text-[10px] text-blue-500 hover:text-blue-700 font-bold">اجعله افتراضي</button>
              )}
              <button onClick={() => removeAddress(a.id)} className="text-[10px] text-red-400 hover:text-red-600 font-bold">حذف</button>
            </div>
            <span className="text-xs font-black text-neutral-900">{a.label}</span>
          </div>
          <p className="text-xs text-neutral-700 text-right">{a.firstName} {a.lastName} — {a.phone}</p>
          <p className="text-[11px] text-gray-400 text-right">{a.gov} — {a.city} — {a.address}</p>
          {a.isDefault && <span className="inline-block text-[9px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">افتراضي</span>}
        </motion.div>
      ))}

      {showForm ? (
        <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="الاسم الأول *" dir="rtl" className={inputCls} />
            <input value={form.lastName}  onChange={e => set('lastName',  e.target.value)} placeholder="اسم العائلة" dir="rtl" className={inputCls} />
            <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01xxxxxxxxx *" dir="ltr" className={`${inputCls} text-left`} />
            <select value={form.label} onChange={e => set('label', e.target.value)} dir="rtl" className={inputCls}>
              <option value="المنزل">المنزل</option>
              <option value="العمل">العمل</option>
            </select>
            <select value={form.gov} onChange={e => set('gov', e.target.value)} dir="rtl" className={inputCls}>
              {GOVS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="المدينة" dir="rtl" className={inputCls} />
          </div>
          <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} placeholder="العنوان بالتفصيل *" dir="rtl" className={`${inputCls} resize-none`} />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={addAddress} disabled={saving}
                className="bg-[#18191d] text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-black disabled:opacity-60 transition-colors">
                {saving ? 'حفظ...' : 'حفظ العنوان'}
              </button>
              <button onClick={() => setShowForm(false)} className="text-xs text-gray-500 font-bold hover:text-neutral-900">إلغاء</button>
            </div>
            <label className="flex items-center gap-2 text-xs text-neutral-700">
              <input type="checkbox" checked={form.isDefault} onChange={e => set('isDefault', e.target.checked)} className="w-4 h-4 accent-neutral-900" />
              افتراضي
            </label>
          </div>
          {error && <p className="text-[11px] text-red-600 font-semibold text-right">{error}</p>}
        </div>
      ) : (
        <button onClick={() => setShowForm(true)}
          className="w-full border-2 border-dashed border-gray-200 rounded-2xl py-4 text-xs font-bold text-gray-400 hover:border-neutral-900 hover:text-neutral-900 transition-colors">
          + إضافة عنوان جديد
        </button>
      )}
    </div>
  )
}

function WishlistSection() {
  const navigate = useNavigate()
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/account/wishlist')
      .then(res => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const removeItem = async (productId) => {
    try { await api.delete(`/account/wishlist/${productId}`); setItems(prev => prev.filter(i => i.productId !== productId)) }
    catch (e) { alert(e.message) }
  }

  if (loading) return <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 text-sm animate-pulse">جاري التحميل...</div>

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 py-12 flex flex-col items-center gap-3">
        <p className="text-4xl">💜</p>
        <p className="text-sm font-bold text-neutral-900">مفضلتك فاضية</p>
        <p className="text-xs text-gray-400">اضغط القلب على أي منتج لإضافته هنا</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((w, i) => (
        <motion.div key={w.id}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex items-center gap-3"
        >
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-neutral-100 shrink-0 cursor-pointer"
            onClick={() => navigate(`/product/${encodeURIComponent(w.product?.slug || w.productId)}`)}>
            {w.product?.mainImage
              ? <img src={w.product.mainImage} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[8px] font-bold">صورة</div>}
          </div>
          <div className="flex-1 text-right min-w-0">
            <p className="text-xs font-bold text-neutral-900 truncate">{w.product?.nameAr}</p>
            <p className="text-[11px] text-gray-400">{w.product?.category}</p>
          </div>
          <p className="text-sm font-black text-neutral-900 shrink-0">
            {Number(w.product?.price || 0).toLocaleString('ar-EG')} جم
          </p>
          <button onClick={() => removeItem(w.productId)}
            className="text-red-400 hover:text-red-600 text-lg font-bold shrink-0" title="إزالة">×</button>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AccountPage() {
  const { user, loading: authLoading } = useAuth()
  const [tab, setTab] = useState('profile')

  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      <Navbar />

      {authLoading ? (
        <div className="max-w-md mx-auto mt-10 h-64 animate-pulse bg-white rounded-3xl border border-gray-100" />
      ) : !user ? (
        <LoginCard />
      ) : (
        <div className="px-3 sm:px-6 lg:px-10 py-6 pb-14 max-w-4xl mx-auto space-y-5">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between">
            <span className="text-xs text-gray-400">{user.phone}</span>
            <h1 className="text-2xl font-black text-neutral-900">أهلاً، {user.name || 'عميلنا'} 👋</h1>
          </motion.div>

          {/* Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {NAV.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)}
                className={`shrink-0 text-xs font-bold px-4 py-2 rounded-xl transition-colors ${
                  tab === n.id ? 'bg-[#18191d] text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-400'
                }`}>
                {n.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div key={tab}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'profile'   && <ProfileSection />}
              {tab === 'orders'    && <OrdersSection />}
              {tab === 'addresses' && <AddressesSection />}
              {tab === 'wishlist'  && <WishlistSection />}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      <Footer />
    </div>
  )
}
