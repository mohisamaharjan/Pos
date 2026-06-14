"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import ProtectedRoute from "@/components/ProtectedRoute"
import { LanguageToggle, useLanguage } from "@/components/LanguageToggle"

type Product = {
  id: number
  name: string
  price: number
  stock: number
  image: string
}

const fetchProducts = async () => {
  const res = await fetch("http://localhost:5000/api/products")
  return res.json()
}

export default function ProductsPage() {
  const queryClient = useQueryClient()
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [stock, setStock] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [message, setMessage] = useState("")
  const { t } = useLanguage()

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token")
      const formData = new FormData()
      formData.append("name", name)
      formData.append("price", price)
      formData.append("stock", stock)
      if (image) formData.append("image", image)
      const res = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      })
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      setMessage(t("Product added!", "उत्पादन थपियो!"))
      setName("")
      setPrice("")
      setStock("")
      setImage(null)
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const token = localStorage.getItem("token")
      await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
    }
  })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !price) return
    addMutation.mutate()
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">

        {/* Sidebar */}
        <div className="w-64 bg-white border-r p-6 flex flex-col gap-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4">{t("Nepal POS", "नेपाल पोस")}</h2>
          <a href="/dashboard" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Dashboard", "ड्यासबोर्ड")}</a>
          <a href="/pos" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("POS", "पोस")}</a>
          <a href="/products" className="p-3 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">{t("Products", "उत्पादनहरू")}</a>
          <a href="/orders" className="p-3 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">{t("Orders", "अर्डरहरू")}</a>
          <div className="mt-4">
            <LanguageToggle />
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">{t("Products", "उत्पादनहरू")}</h1>

          {/* Add Product Form */}
          <div className="bg-white rounded-xl border p-6 mb-6">
            <h2 className="text-base font-semibold text-gray-700 mb-4">{t("Add New Product", "नयाँ उत्पादन थप्नुहोस्")}</h2>
            {message && <p className="text-green-600 text-sm mb-3">{message}</p>}
            <form onSubmit={handleAdd} className="flex flex-wrap gap-3">
              <input
                placeholder={t("Product name", "उत्पादनको नाम")}
                className="flex-1 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={name}
                onChange={e => setName(e.target.value)}
              />
              <input
                placeholder={t("Price (Rs.)", "मूल्य (रु.)")}
                type="number"
                className="w-32 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={price}
                onChange={e => setPrice(e.target.value)}
              />
              <input
                placeholder={t("Stock", "स्टक")}
                type="number"
                className="w-24 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={stock}
                onChange={e => setStock(e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                className="border border-gray-200 rounded-lg p-3 text-sm"
                onChange={e => setImage(e.target.files?.[0] || null)}
              />
              <button
                type="submit"
                disabled={addMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-lg text-sm font-medium"
              >
                {addMutation.isPending ? t("Adding...", "थप्दै...") : t("Add", "थप्नुहोस्")}
              </button>
            </form>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Image", "तस्बिर")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Name", "नाम")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Price", "मूल्य")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Stock", "स्टक")}</th>
                  <th className="text-left p-4 text-sm font-medium text-gray-600">{t("Action", "कार्य")}</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={5} className="text-center p-8 text-gray-400 text-sm">{t("Loading...", "लोड हुँदैछ...")}</td>
                  </tr>
                )}
                {!isLoading && products.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center p-8 text-gray-400 text-sm">{t("No products yet!", "अहिलेसम्म कुनै उत्पादन छैन!")}</td>
                  </tr>
                )}
                {products.map((p: Product) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="p-4">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">{t("No img", "तस्बिर छैन")}</div>
                      )}
                    </td>
                    <td className="p-4 text-sm text-gray-800">{p.name}</td>
                    <td className="p-4 text-sm text-gray-800">Rs. {p.price}</td>
                    <td className="p-4 text-sm text-gray-800">{p.stock}</td>
                    <td className="p-4">
                      <button
                        onClick={() => deleteMutation.mutate(p.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        {t("Delete", "मेटाउनुहोस्")}
                      </button>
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