import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { CartToastProvider } from './context/CartToastContext'
import HomePage     from './pages/HomePage'
import CategoryPage from './pages/CategoryPage'
import ProductPage  from './pages/ProductPage'
import CartPage     from './pages/CartPage'
import AccountPage  from './pages/AccountPage'
import SearchPage   from './pages/SearchPage'
import NotFoundPage from './pages/NotFoundPage'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <CartToastProvider>
          <Routes>
            <Route path="/"                element={<HomePage />} />
            <Route path="/category/:slug"  element={<CategoryPage />} />
            <Route path="/product/:slug"   element={<ProductPage />} />
            <Route path="/cart"            element={<CartPage />} />
            <Route path="/account"         element={<AccountPage />} />
            <Route path="/search"          element={<SearchPage />} />
            <Route path="*"               element={<NotFoundPage />} />
          </Routes>
          </CartToastProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
