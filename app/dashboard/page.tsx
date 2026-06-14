"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import ProtectedRoute from "@/components/ProtectedRoute"
import { LanguageToggle, useLanguage } from "@/components/LanguageToggle"

type Stats = {
  todaySales: number
  totalOrders: number
  totalProducts: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    todaySales: 0,
    totalOrders: 0,
    totalProducts: 0
  })
  const router = useRouter()
  const { t } = useLanguage()

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard/stats")
      .then(res => res.json())
      .then(data => setStats(data))
  }, [])

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/login")
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">

        {/* Sidebar */}
        <div className="w-64 bg-white border-r p-6 flex flex-col gap-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {t("Nepal POS", "नेपाल पोस")}
          </h2>
          <a href="/dashboard" className="p-3 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">
            {t("Dashboard", "ड्यासबोर्ड")}
          </a>
          <a href="/pos" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">
            {t("POS", "पोस")}
          </a>
          <a href="/products" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">
            {t("Products", "उत्पादनहरू")}
          </a>
          <a href="/orders" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">
            {t("Orders", "अर्डरहरू")}
          </a>
          <div className="mt-4">
            <LanguageToggle />
          </div>
          <div className="mt-auto">
            <button
              onClick={logout}
              className="w-full p-3 rounded-lg text-red-500 hover:bg-red-50 text-sm text-left"
            >
              {t("Logout", "लगआउट")}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            {t("Dashboard", "ड्यासबोर्ड")}
          </h1>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border p-6">
              <p className="text-sm text-gray-500">{t("Today's Sales", "आजको बिक्री")}</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">Rs. {stats.todaySales}</p>
            </div>
            <div className="bg-white rounded-xl border p-6">
              <p className="text-sm text-gray-500">{t("Total Orders", "कुल अर्डर")}</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalOrders}</p>
            </div>
            <div className="bg-white rounded-xl border p-6">
              <p className="text-sm text-gray-500">{t("Products", "उत्पादनहरू")}</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalProducts}</p>
            </div>
          </div>
        </div>

      </div>
    </ProtectedRoute>
  )
}