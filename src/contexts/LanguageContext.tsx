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
  }, [])

  useEffect(() => {
    if (!isClient) return
    fetch(`/lang/${language}.json`)
      .then(res => res.json())
      .then(data => setTranslations(data))
      .catch(err => console.error("Failed to load translations", err))
  }, [language, isClient])

  const changeLanguage = (lang: string) => {
    setLanguage(lang)
    localStorage.setItem('sawah_lang', lang)
  }

  const t = (key: string) => {
    return translations[key] || key
  }

  if (!isClient) return <>{children}</>

  return (
    <LanguageContext.Provider value={{ language, translations, t, changeLanguage }}>
      <div dir={language === 'ar' ? 'rtl' : 'ltr'} style={{ height: '100%' }}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}
