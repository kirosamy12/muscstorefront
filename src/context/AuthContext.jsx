import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token  = localStorage.getItem('customer_token')
    const stored = localStorage.getItem('customer_user')
    if (token && stored) {
      try { setUser(JSON.parse(stored)) } catch { logout() }
    }
    setLoading(false)
  }, [])

  // Step 1 — أرسل OTP للرقم
  // في dev الـ OTP بيرجع في الـ response وفي terminal الـ backend
  const sendOtp = async (phone) => {
    const res = await api.post('/auth/send-otp', { phone })
    return res.data   // { expiresIn, otp? }
  }

  // Step 2 — تحقق من الكود وسجّل دخول
  const verifyOtp = async (phone, otp) => {
    const res = await api.post('/auth/verify-otp', { phone, otp })
    const { accessToken, refreshToken, customer, isNewCustomer } = res.data
    localStorage.setItem('customer_token',  accessToken)
    localStorage.setItem('customer_refresh', refreshToken)
    localStorage.setItem('customer_user', JSON.stringify(customer))
    setUser(customer)
    return { customer, isNewCustomer }
  }

  const logout = () => {
    try { api.post('/auth/logout').catch(() => {}) } catch {}
    localStorage.removeItem('customer_token')
    localStorage.removeItem('customer_refresh')
    localStorage.removeItem('customer_user')
    setUser(null)
  }

  const updateUser = (data) => {
    const updated = { ...user, ...data }
    localStorage.setItem('customer_user', JSON.stringify(updated))
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, verifyOtp, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
