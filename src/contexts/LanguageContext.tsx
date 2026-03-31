'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

type Translations = Record<string, string>

interface LanguageContextType {
  language: string
  translations: Translations
  t: (key: string) => string
  changeLanguage: (lang: string) => void
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  translations: {},
  t: (key) => key,
  changeLanguage: () => {},
})

export const useLanguage = () => useContext(LanguageContext)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<string>('en')
  const [translations, setTranslations] = useState<Translations>({})
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const savedLang = localStorage.getItem('sawah_lang') || 'en'
    setLanguage(savedLang)
    
    // Set global attributes
    document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = savedLang
  }, [])

  useEffect(() => {
    if (!isClient) return
    const fetchTranslations = async () => {
      try {
        const res = await fetch(`/lang/${language}.json`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        setTranslations(data)
      } catch (err) {
        console.warn(`Language Warning: Failed to load translations from /lang/${language}.json. Using fallback keys. Error:`, err)
      }
    }
    fetchTranslations()
  }, [language, isClient])

  const changeLanguage = (lang: string) => {
    setLanguage(lang)
    localStorage.setItem('sawah_lang', lang)
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }

  const t = (key: string) => {
    return translations[key] || key
  }

  if (!isClient) return <>{children}</>

  return (
    <LanguageContext.Provider value={{ language, translations, t, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}
