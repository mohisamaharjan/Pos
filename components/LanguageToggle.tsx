"use client"

import { useState, createContext, useContext, useEffect } from "react"

type LanguageContextType = {
  isNepali: boolean
  toggleLanguage: () => void
  t: (en: string, ne: string) => string
}

export const LanguageContext = createContext<LanguageContextType>({
  isNepali: false,
  toggleLanguage: () => {},
  t: (en) => en
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [isNepali, setIsNepali] = useState(false)

  // Load saved language on start
  useEffect(() => {
    const saved = localStorage.getItem("language")
    if (saved === "nepali") setIsNepali(true)
  }, [])

  const toggleLanguage = () => {
    setIsNepali(prev => {
      const next = !prev
      localStorage.setItem("language", next ? "nepali" : "english")
      return next
    })
  }

  const t = (en: string, ne: string) => isNepali ? ne : en

  return (
    <LanguageContext.Provider value={{ isNepali, toggleLanguage, t }}>
      <div style={{ fontFamily: isNepali ? "var(--font-devanagari)" : "var(--font-geist-sans)" }}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}

export function LanguageToggle() {
  const { isNepali, toggleLanguage } = useContext(LanguageContext)
  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm hover:bg-gray-50"
    >
      {isNepali ? "🇬🇧 English" : "🇳🇵 नेपाली"}
    </button>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}