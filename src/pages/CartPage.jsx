import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'

// ─── Constants ────────────────────────────────────────────────────────────────

const GOVS = ['القاهرة','الجيزة','الإسكندرية','المنصورة','طنطا','أسيوط','الأقصر','أسوان','بورسعيد','السويس','الإسماعيلية','سوهاج','الدقهلية','الشرقية','المنوفية']

const PAYMENT_METHODS = [
  { key: 'CASH',       label: 'الدفع عند الاستلام', desc: 'كاش للمندوب',      icon: '💵' },
  { key: 'CARD',       label: 'بطاقة بنكية',        desc: 'دفع آمن أونلاين', icon: '💳' },
  { key: 'WALLET',     label: 'محفظة إلكترونية',    desc: 'فودافون كاش',     icon: '📱' },
  { key: 'INSTALMENT', label: 'تقسيط',              desc: 'فاليو / شهري',    icon: '📆' },
]

const EMPTY_ADDRESS = {
  label: 'المنزل', firstName: '', lastName: '', phone: '',
  gov: 'القاهرة', city: '', address: '', isDefault: false,
}

// ─── Steps indicator ──────────────────────────────────────────────────────────

function Steps({ current }) {
  const steps = ['السلة', 'العنوان', 'الدفع']
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
            i < current ? 'bg-green-100 text-green-700'
            : i === current ? 'bg-[#18191d] text-white'
            : 'bg-gray-100 text-gray-400'
          }`}>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
              {i < current ? '✓' : i + 1}
            </span>
            <span>{s}</span>
          </div>
          {i < steps.length - 1 && <span className="text-gray-300 text-xs">←</span>}
        </div>
      ))}
    </div>
  )
}

// ─── OTP Login Card — 6 input boxes ─────────────────────────────────────────

function OtpLoginCard({ onNeedAuth }) {
  const { sendOtp, verifyOtp } = useAuth()
  const [phone, setPhone]     = useState('')
  const [digits, setDigits]   = useState(['', '', '', '', '', ''])
  const [stage, setStage]     = useState('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [devOtp, setDevOtp]   = useState(null)
  const [seconds, setSeconds] = useState(0)
  const inputRefs             = Array.from({ length: 6 }, () => useRef(null)) // eslint-disable-line

  useEffect(() => {
    if (seconds <= 0) return
    const t = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  // أول box يتفوكس أوتوماتيك
  useEffect(() => {
    if (stage === 'code') setTimeout(() => inputRefs[0].current?.focus(), 100)
  }, [stage]) // eslint-disable-line

  const handleDigit = (i, val) => {
    const v = val.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = v
    setDigits(next)
    setError('')
    if (v && i < 5) inputRefs[i + 1].current?.focus()
    if (!v && i > 0) inputRefs[i - 1].current?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputRefs[i - 1].current?.focus()
    if (e.key === 'ArrowLeft'  && i < 5) inputRefs[i + 1].current?.focus()
    if (e.key === 'ArrowRight' && i > 0) inputRefs[i - 1].current?.focus()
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
      setStage('code')
      setSeconds(res?.expiresIn || 300)
      if (res?.otp) {
        setDevOtp(res.otp)
        // ملأ الـ boxes تلقائياً في dev
        const d = String(res.otp).split('').slice(0, 6)
        setDigits(d.concat(Array(6 - d.length).fill('')))
      }
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const handleVerify = async () => {
    const code = digits.join('')
    if (code.length < 6) { setError('اكتب الكود كامل (6 أرقام)'); return }
    setError(''); setLoading(true)
    try {
      await verifyOtp(phone, code)
      onNeedAuth?.()
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5 max-w-sm mx-auto"
    >
      <div className="text-center space-y-1.5">
        <div className="w-12 h-12 bg-[#18191d] text-white rounded-2xl flex items-center justify-center mx-auto text-lg font-black">M</div>
        <h3 className="text-base font-black text-neutral-900">سجّل دخول عشان تكمل الطلب</h3>
        <p className="text-xs text-gray-400">بنبعت كود تأكيد على رقم موبايلك</p>
      </div>

      {stage === 'phone' ? (
        <div className="space-y-3">
          <input
            type="tel" dir="ltr" value={phone}
            onChange={e => { setPhone(e.target.value); setError('') }}
            placeholder="01xxxxxxxxx"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-left focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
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
              كود الاختبار:{' '}
              <span className="font-black font-mono tracking-widest">{devOtp}</span>
            </div>
          )}

          {/* 6 OTP boxes */}
          <div className="flex gap-2 justify-center" dir="ltr" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={inputRefs[i]}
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
            {loading ? 'جاري التحقق...' : 'تأكيد الكود'}
          </button>

          <div className="flex items-center justify-between text-xs">
            <button onClick={() => { setStage('phone'); setDigits(['','','','','','']); setDevOtp(null) }}
              className="text-gray-400 hover:text-neutral-700 font-semibold">
              تغيير الرقم
            </button>
            {seconds > 0
              ? <span className="text-gray-400">ينتهي خلال {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
              : <button onClick={handleSend} className="text-blue-500 hover:text-blue-700 font-semibold">إعادة إرسال</button>
            }
          </div>
        </div>
      )}

      {error && (
        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl px-4 py-2 text-xs text-red-600 font-semibold text-right">
          {error}
        </motion.p>
      )}
    </motion.div>
  )
}

// ─── Address Form ─────────────────────────────────────────────────────────────

function AddressForm({ onSaved }) {
  const [form, setForm]     = useState(EMPTY_ADDRESS)
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.firstName.trim() || !/^01[0-9]{9}$/.test(form.phone) || !form.address.trim()) {
      setError('اكتب الاسم، رقم صحي، والعنوان بالتفصيل')
      return
    }
    setError(''); setSaving(true)
    try {
      const res = await api.post('/account/addresses', form)
      onSaved?.(res.data)
      setForm(EMPTY_ADDRESS)
    } catch (e) {
      setError(e.message)
    } finally { setSaving(false) }
  }

  const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-neutral-900 bg-white'

  return (
    <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3">
      <p className="text-xs font-black text-neutral-900 text-right">إضافة عنوان جديد</p>
      <div className="grid grid-cols-2 gap-3">
        <input value={form.firstName} onChange={e => set('firstName', e.target.value)} placeholder="الاسم الأول *" dir="rtl" className={inputCls} />
        <input value={form.lastName}  onChange={e => set('lastName',  e.target.value)} placeholder="اسم العائلة" dir="rtl" className={inputCls} />
        <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01xxxxxxxxx *" dir="ltr" className={`${inputCls} text-left`} />
        <select value={form.label} onChange={e => set('label', e.target.value)} dir="rtl" className={inputCls}>
          <option value="المنزل">المنزل</option>
          <option value="العمل">العمل</option>
          <option value="آخر">آخر</option>
        </select>
        <select value={form.gov} onChange={e => set('gov', e.target.value)} dir="rtl" className={inputCls}>
          {GOVS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="المدينة / المنطقة" dir="rtl" className={inputCls} />
      </div>
      <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} placeholder="العنوان بالتفصيل *" dir="rtl"
        className={`${inputCls} resize-none`} />
      <div className="flex items-center justify-between">
        <button onClick={handleSave} disabled={saving}
          className="bg-[#18191d] text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-black disabled:opacity-60 transition-colors">
          {saving ? 'جاري الحفظ...' : 'حفظ العنوان'}
        </button>
        <label className="flex items-center gap-2 text-xs text-neutral-700">
          <input type="checkbox" checked={form.isDefault} onChange={e => set('isDefault', e.target.checked)} className="w-4 h-4 accent-neutral-900" />
          عنوان افتراضي
        </label>
      </div>
      {error && <p className="text-[11px] text-red-600 font-semibold text-right">{error}</p>}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CartPage() {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const { items, count, subtotal, updateQty, updateAddon, removeItem, clearCart, pushCartToServer, installService } = useCart()

  const [step, setStep]                 = useState(0)
  const [addresses, setAddresses]       = useState([])
  const [showAddrForm, setShowAddrForm] = useState(false)
  const [selectedAddr, setSelectedAddr] = useState(null)
  const [payment, setPayment]           = useState('CASH')
  const [couponCode, setCouponCode]     = useState('')
  const [couponState, setCouponState]   = useState(null)   // {valid, discountAmt, message}
  const [customerNote, setCustomerNote] = useState('')
  const [placing, setPlacing]           = useState(false)
  const [orderDone, setOrderDone]       = useState(null)   // {orderNumber,total}

  // جلب العناوين لما العميل يسجل دخول
  useEffect(() => {
    if (!user) { setAddresses([]); setSelectedAddr(null); return }
    api.get('/account/addresses')
      .then(res => {
        const list = res.data || []
        setAddresses(list)
        const def = list.find(a => a.isDefault) || list[0]
        if (def) setSelectedAddr(def.id)
      })
      .catch(() => setAddresses([]))
  }, [user])

  // ── Coupon ─────────────────────────────────────────────────────────────
  const applyCoupon = async () => {
    if (!couponCode.trim()) { setCouponState(null); return }
    try {
      const res = await api.post('/coupons/validate', { code: couponCode.trim(), cartTotal: subtotal })
      setCouponState(res.data)
    } catch (e) {
      setCouponState({ valid: false, discountAmt: 0, message: e.message })
    }
  }

  const discountAmt = couponState?.valid ? (couponState.discountAmt || 0) : 0
  const total = Math.max(0, subtotal - discountAmt)   // الشحن بيتحسب في الـ backend

  // ── Submit order ────────────────────────────────────────────────────────
  const placeOrder = async () => {
    if (!selectedAddr) return
    setPlacing(true)
    try {
      // ارفع السلة للسيرفر الأول — الطلب بيتعمل من سلة الـ DB
      await pushCartToServer()
      const res = await api.post('/orders', {
        addressId:     selectedAddr,
        paymentMethod: payment,
        couponCode:    couponState?.valid ? couponCode.trim() : undefined,
        customerNote:  customerNote.trim() || undefined,
      })
      setOrderDone(res.data?.order || res.data)
      clearCart()
    } catch (e) {
      alert(e.message || 'فشل إنشاء الطلب')
    } finally { setPlacing(false) }
  }

  // ── Success screen ──────────────────────────────────────────────────────
  if (orderDone) {
    return (
      <div className="bg-gray-50 min-h-screen antialiased">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 text-center space-y-5"
          >
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.15 }}
              className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto"
            >
              ✓
            </motion.div>
            <h2 className="text-xl font-black text-neutral-900">تم تأكيد طلبك بنجاح!</h2>
            <p className="text-sm text-gray-500">رقم الطلب:</p>
            <p className="text-2xl font-black text-[#18191d] font-mono">{orderDone.orderNumber}</p>
            <p className="text-sm font-bold text-neutral-900">الإجمالي: {Number(orderDone.total || 0).toLocaleString('ar-EG')} جنيه</p>
            <div className="flex items-center gap-3 justify-center pt-2">
              <button onClick={() => navigate('/account')}
                className="bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-black transition-colors">
                تتبع طلبي
              </button>
              <button onClick={() => navigate('/')}
                className="border border-gray-200 text-gray-600 text-xs font-bold px-5 py-2.5 rounded-full hover:bg-gray-50 transition-colors">
                مواصلة التسوق
              </button>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen antialiased">
      <Navbar />

      <div className="px-3 sm:px-6 lg:px-10 py-6 pb-28 lg:pb-14 max-w-6xl mx-auto space-y-6">
        <Steps current={step} />

        {/* ══ Step 1 — السلة ═══════════════════════════════════════ */}
        {step === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {items.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 py-16 flex flex-col items-center gap-3">
                <p className="text-5xl">🛒</p>
                <p className="text-sm font-bold text-neutral-900">السلة فاضية</p>
                <button onClick={() => navigate('/')}
                  className="bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-black transition-colors">
                  ابدأ التسوق
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
                {/* Items */}
                <div className="lg:col-span-2 space-y-3">
                  {items.map(item => (
                    <motion.div key={item.key}
                      layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex gap-3"
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                        {item.image
                          ? <img src={item.image} alt={item.name}
                              className="w-full h-full object-cover"
                              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                            />
                          : null}
                        <div className={`w-full h-full items-center justify-center text-gray-300 text-xs font-bold ${item.image ? 'hidden' : 'flex'}`}>
                          📦
                        </div>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1 text-right">
                        <p className="text-[10px] text-gray-400">{item.category}</p>
                        <p className="text-sm font-bold text-neutral-900 truncate">{item.name}</p>
                        {item.colorLabel && <p className="text-[10px] text-gray-400">الاختيار: {item.colorLabel}</p>}

                        {/* Addon toggle */}
                        <label className="inline-flex items-center gap-2 text-[10px] text-neutral-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!(item.addon && item.addon.active)}
                            onChange={e => updateAddon(item.key, { label: installService.label, price: installService.price, active: e.target.checked })}
                            className="w-3.5 h-3.5 accent-neutral-900"
                          />
                          {installService.label} (+{installService.price.toLocaleString('ar-EG')} جم)
                        </label>
                      </div>

                      <div className="flex flex-col items-end justify-between shrink-0 gap-2">
                        <p className="text-sm font-black text-neutral-900">
                          {(item.price * item.qty + ((item.addon?.active ? item.addon.price : 0))).toLocaleString('ar-EG')} جم
                        </p>
                        <div className="flex items-center gap-1 bg-gray-100 rounded-full border border-gray-200">
                          <button onClick={() => updateQty(item.key, item.qty - 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-gray-200 rounded-full text-sm font-bold">−</button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">{item.qty}</span>
                          <button onClick={() => updateQty(item.key, item.qty + 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-700 hover:bg-gray-200 rounded-full text-sm font-bold">+</button>
                        </div>
                        <button onClick={() => removeItem(item.key)}
                          className="text-[10px] text-red-400 hover:text-red-600 font-bold transition-colors">حذف</button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4 sticky top-24">
                  <h3 className="text-sm font-black text-neutral-900 text-right">ملخص الطلب</h3>

                  {/* Coupon */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input value={couponCode} onChange={e => { setCouponCode(e.target.value); setCouponState(null) }}
                        placeholder="كود الخصم" dir="ltr"
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs text-left focus:outline-none focus:ring-2 focus:ring-neutral-900" />
                      <button onClick={applyCoupon}
                        className="bg-[#18191d] text-white text-[11px] font-bold px-3 rounded-xl hover:bg-black transition-colors">
                        تطبيق
                      </button>
                    </div>
                    {couponState && (
                      <p className={`text-[10px] font-semibold text-right ${couponState.valid ? 'text-green-600' : 'text-red-500'}`}>
                        {couponState.valid ? `✓ خصم ${couponState.discountAmt.toLocaleString('ar-EG')} جم` : couponState.message || 'كود غير صالح'}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
                    <div className="flex justify-between"><span>المجموع ({count} منتج)</span><span className="font-bold text-neutral-900">{subtotal.toLocaleString('ar-EG')} جم</span></div>
                    {discountAmt > 0 && (
                      <div className="flex justify-between text-green-600"><span>خصم الكوبون</span><span className="font-bold">− {discountAmt.toLocaleString('ar-EG')} جم</span></div>
                    )}
                    <div className="flex justify-between text-gray-400"><span>الشحن</span><span>يحدد مع العنوان</span></div>
                  </div>

                  <button onClick={() => setStep(1)}
                    className="w-full h-11 bg-[#18191d] text-white font-bold text-sm rounded-xl hover:bg-black transition-colors">
                    متابعة للعنوان ←
                  </button>
                </div>
              </div>
            )}

            {/* ── Sticky mobile bottom bar ── */}
            {items.length > 0 && (
              <motion.div
                initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-2xl px-4 py-3 safe-pb"
              >
                <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 h-12 bg-[#18191d] text-white font-black text-sm rounded-2xl hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-lg"
                  >
                    <span>متابعة</span>
                    <span className="text-base">←</span>
                  </button>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] text-gray-400">الإجمالي</p>
                    <p className="text-base font-black text-neutral-900">
                      {total.toLocaleString('ar-EG')} <span className="text-xs font-bold">جم</span>
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ══ Step 2 — العنوان ═══════════════════════════════════ */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-4">
            {!authLoading && !user ? (
              <OtpLoginCard onNeedAuth={async () => {
                // بعد الـ login: جيب العناوين وانتقل فوراً لو فيه عناوين
                try {
                  const res = await api.get('/account/addresses')
                  const list = res.data || []
                  setAddresses(list)
                  const def = list.find(a => a.isDefault) || list[0]
                  if (def) setSelectedAddr(def.id)
                  // لو فيه عنوان محفوظ → انتقل للدفع مباشرة
                  if (list.length > 0) setStep(2)
                  // لو مفيش → ابقى في step 1 عشان يضيف عنوان
                } catch {}
              }} />
            ) : (
              <>
                <div className="space-y-3">
                  {addresses.length === 0 && !showAddrForm && (
                    <div className="bg-white rounded-2xl border border-gray-100 py-10 text-center space-y-3">
                      <p className="text-3xl">📍</p>
                      <p className="text-sm font-bold text-neutral-900">مفيش عناوين محفوظة</p>
                      <button onClick={() => setShowAddrForm(true)}
                        className="bg-[#18191d] text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-black transition-colors">
                        أضف عنوانك الأول
                      </button>
                    </div>
                  )}

                  {addresses.map(addr => (
                    <motion.button
                      key={addr.id}
                      onClick={() => setSelectedAddr(addr.id)}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={`w-full text-right bg-white rounded-2xl border-2 p-4 transition-colors ${
                        selectedAddr === addr.id ? 'border-neutral-900' : 'border-gray-100 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-400">{addr.gov} — {addr.city}</span>
                        <span className="text-xs font-black text-neutral-900">{addr.label}</span>
                      </div>
                      <p className="text-xs text-neutral-700 mt-1">{addr.firstName} {addr.lastName} — {addr.phone}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">{addr.address}</p>
                      {addr.isDefault && <span className="inline-block mt-1 text-[9px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">افتراضي</span>}
                    </motion.button>
                  ))}
                </div>

                {showAddrForm && (
                  <AddressForm
                    onSaved={() => {
                      setShowAddrForm(false)
                      // refresh
                      api.get('/account/addresses').then(res => {
                        const list = res.data || []
                        setAddresses(list)
                        if (list.length) setSelectedAddr(list[list.length - 1].id)
                      }).catch(() => {})
                    }}
                  />
                )}

                <div className="flex items-center gap-3 justify-between pt-2">
                  <button onClick={() => setStep(0)}
                    className="text-xs text-gray-500 hover:text-neutral-900 font-bold border border-gray-200 px-4 py-2 rounded-xl transition-colors">
                    → رجوع للسلة
                  </button>
                  {!showAddrForm && addresses.length > 0 && (
                    <button onClick={() => setShowAddrForm(true)}
                      className="text-xs text-blue-500 hover:text-blue-700 font-bold">
                      + عنوان جديد
                    </button>
                  )}
                  <button onClick={() => setStep(2)} disabled={!selectedAddr}
                    className="bg-[#18191d] text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-black disabled:opacity-40 transition-colors">
                    متابعة للدفع ←
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ══ Step 3 — الدفع ═════════════════════════════════════ */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-4">
            {/* Payment methods */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
              <h3 className="text-sm font-black text-neutral-900 text-right">طريقة الدفع</h3>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(m => (
                  <motion.button
                    key={m.key}
                    onClick={() => setPayment(m.key)}
                    whileTap={{ scale: 0.97 }}
                    className={`p-3 rounded-xl border-2 text-right transition-colors ${
                      payment === m.key ? 'border-neutral-900 bg-neutral-900/5' : 'border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-neutral-900">{m.icon} {m.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{m.desc}</p>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Note */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2">
              <label className="text-xs font-bold text-neutral-700 block text-right">ملاحظات على الطلب (اختياري)</label>
              <textarea value={customerNote} onChange={e => setCustomerNote(e.target.value)} rows={2} dir="rtl"
                placeholder="مثال: الاتصال قبل التوصيل"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm text-right resize-none focus:outline-none focus:ring-2 focus:ring-neutral-900" />
            </div>

            {/* Final summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-500"><span>المنتجات ({count})</span><span className="font-bold text-neutral-900">{subtotal.toLocaleString('ar-EG')} جم</span></div>
              {discountAmt > 0 && <div className="flex justify-between text-green-600"><span>خصم</span><span className="font-bold">− {discountAmt.toLocaleString('ar-EG')} جم</span></div>}
              <div className="flex justify-between text-gray-400"><span>الشحن</span><span>يظهر بعد التأكيد</span></div>
              <div className="flex justify-between border-t border-gray-100 pt-2">
                <span className="font-black text-sm text-neutral-900">الإجمالي المبدئي</span>
                <span className="font-black text-sm text-[#18191d]">{total.toLocaleString('ar-EG')} جم</span>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-between">
              <button onClick={() => setStep(1)}
                className="text-xs text-gray-500 hover:text-neutral-900 font-bold border border-gray-200 px-4 py-2 rounded-xl transition-colors">
                → رجوع للعنوان
              </button>
              <motion.button
                onClick={placeOrder} disabled={placing}
                whileTap={{ scale: 0.97 }}
                className="bg-[#18191d] text-white text-sm font-bold px-8 py-3 rounded-full hover:bg-black disabled:opacity-60 transition-colors flex items-center gap-2"
              >
                {placing && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {placing ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب ✓'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  )
}
