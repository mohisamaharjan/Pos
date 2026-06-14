"use client"

import { useState, useEffect } from "react"
import ProtectedRoute from "@/components/ProtectedRoute"
import { LanguageToggle, useLanguage } from "@/components/LanguageToggle"

type Product = {
  id: number
  name: string
  price: number
  stock: number
  image: string
}

type CartItem = {
  id: number
  name: string
  price: number
  qty: number
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [message, setMessage] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const { t } = useLanguage()

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => setProducts(data))
  }, [])

  const addToCart = (product: Product) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === product.id)
      if (exists) {
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev, { ...product, qty: 1 }]
    })
  }

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(i => i.id !== id))
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0)

  const handleCharge = async () => {
    if (cart.length === 0) return
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ total, items: cart, customerEmail })
      })
      if (res.ok) {
        setMessage(t("Order placed successfully! 🎉", "अर्डर सफलतापूर्वक राखियो! 🎉"))
        setCart([])
        setCustomerEmail("")
        setTimeout(() => setMessage(""), 3000)
      }
    } catch (error) {
      setMessage(t("Error placing order", "अर्डर राख्न त्रुटि"))
    }
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">

        {/* Sidebar */}
        <div className="w-64 bg-white border-r p-6 flex flex-col gap-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4">{t("Nepal POS", "नेपाल पोस")}</h2>
          <a href="/dashboard" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Dashboard", "ड्यासबोर्ड")}</a>
          <a href="/pos" className="p-3 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">{t("POS", "पोस")}</a>
          <a href="/products" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Products", "उत्पादनहरू")}</a>
          <a href="/orders" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Orders", "अर्डरहरू")}</a>
          <div className="mt-4">
            <LanguageToggle />
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">{t("POS", "पोस")}</h1>
          {message && (
            <p className="text-green-600 bg-green-50 p-3 rounded-lg text-sm mb-4">{message}</p>
          )}
          {products.length === 0 && (
            <p className="text-gray-400 text-sm">{t("No products found. Add products first!", "कुनै उत्पादन फेला परेन!")}</p>
          )}
          <div className="grid grid-cols-3 gap-4">
            {products.map(p => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="bg-white border rounded-xl p-4 text-left hover:border-blue-400 hover:shadow-sm transition-all"
              >
                {p.image && (
                  <img src={p.image} alt={p.name} className="w-full h-24 object-cover rounded-lg mb-3" />
                )}
                <p className="font-medium text-gray-800">{p.name}</p>
                <p className="text-blue-600 font-bold mt-1">Rs. {p.price}</p>
                <p className="text-gray-400 text-xs mt-1">{t("Stock", "स्टक")}: {p.stock}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Cart */}
        <div className="w-80 bg-white border-l p-6 flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-4">{t("Cart", "कार्ट")}</h2>

          {cart.length === 0 && (
            <p className="text-gray-400 text-sm">{t("No items yet. Click a product!", "कुनै वस्तु छैन!")}</p>
          )}

          <div className="flex-1 space-y-3">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-500">Rs. {item.price} x {item.qty}</p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-gray-800">Rs. {item.price * item.qty}</p>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                </div>
              </div>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between mb-3">
                <span className="font-bold text-gray-800">{t("Total", "जम्मा")}</span>
                <span className="font-bold text-blue-600">Rs. {total}</span>
              </div>
              <input
                type="email"
                placeholder={t("Customer email (optional)", "ग्राहकको इमेल (ऐच्छिक)")}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={customerEmail}
                onChange={e => setCustomerEmail(e.target.value)}
              />
              <button
                onClick={handleCharge}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg text-sm"
              >
                {t(`Charge Rs. ${total}`, `Rs. ${total} लिनुहोस्`)}
              </button>
            </div>
          )}
        </div>

      </div>
    </ProtectedRoute>
  )
}