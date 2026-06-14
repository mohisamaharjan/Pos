"use client"

import { useState, useEffect } from "react"
import ProtectedRoute from "@/components/ProtectedRoute"
import { LanguageToggle, useLanguage } from "@/components/LanguageToggle"

type Order = {
  id: number
  total: number
  status: string
  created_at: string
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const { t } = useLanguage()

  useEffect(() => {
    const token = localStorage.getItem("token")
    fetch("http://localhost:5000/api/orders", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data)
        } else {
          setOrders([])
        }
      })
      .catch(() => setOrders([]))
  }, [])

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">

        {/* Sidebar */}
        <div className="w-64 bg-white border-r p-6 flex flex-col gap-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4">{t("Nepal POS", "नेपाल पोस")}</h2>
          <a href="/dashboard" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Dashboard", "ड्यासबोर्ड")}</a>
          <a href="/pos" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("POS", "पोस")}</a>
          <a href="/products" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Products", "उत्पादनहरू")}</a>
          <a href="/orders" className="p-3 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">{t("Orders", "अर्डरहरू")}</a>
          <div className="mt-4">
            <LanguageToggle />
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">{t("Orders", "अर्डरहरू")}</h1>

          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Order ID", "अर्डर नम्बर")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Total", "जम्मा")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Status", "स्थिति")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Date", "मिति")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center p-8 text-gray-400 text-sm">
                      {t("No orders yet!", "अहिलेसम्म कुनै अर्डर छैन!")}
                    </td>
                  </tr>
                )}
                {orders.map(order => (
                  <tr key={order.id} className="border-b last:border-0">
                    <td className="p-4 text-sm text-gray-800">#{order.id}</td>
                    <td className="p-4 text-sm text-gray-800">Rs. {order.total}</td>
                    <td className="p-4">
                      <span className="bg-green-50 text-green-600 text-xs px-3 py-1 rounded-full">
                        {t(order.status, "सम्पन्न")}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}