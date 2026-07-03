'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User, AuthChangeEvent, Session } from '@supabase/supabase-js'

interface NavbarProps {
  onLoginClick?: () => void
  onSignupClick?: () => void
  isDashboard?: boolean
}

import { useLanguage } from '@/contexts/LanguageContext'

export default function Navbar({ 
  onLoginClick, 
  onSignupClick,
  isDashboard = false
}: NavbarProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [activeSection, setActiveSection] = useState('home')
  const [supabase] = useState(() => createClient())
  const { t, language, changeLanguage } = useLanguage()

  const langs = [
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'AR' },
    { code: 'fr', label: 'FR' },
    { code: 'de', label: 'DE' },
    { code: 'es', label: 'ES' },
    { code: 'it', label: 'IT' },
    { code: 'ru', label: 'RU' },
    { code: 'zh', label: 'ZH' }
  ]

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark'
    setTheme(savedTheme)
    document.documentElement.setAttribute('data-theme', savedTheme)

    const fetchUser = async () => {
      const { data } = await supabase.auth.getSession()
      if (data?.session?.user) {
        const currentUser = data.session.user
        setUser(currentUser)

        // Sync native language if it exists in metadata and hasn't been synced this session
        const prefLang = currentUser.user_metadata?.language
        if (prefLang && !sessionStorage.getItem('lang_synced')) {
          changeLanguage(prefLang)
          sessionStorage.setItem('lang_synced', 'true')
        }
      }
    }
    fetchUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (session?.user) {
        setUser(session.user)
        const prevSync = sessionStorage.getItem('lang_synced')
        if (!prevSync && session.user.user_metadata?.language) {
           changeLanguage(session.user.user_metadata.language)
           sessionStorage.setItem('lang_synced', 'true')
        }
      } else {
        setUser(null)
        sessionStorage.removeItem('lang_synced')
      }
    })

    const handleScroll = () => {
      const sections = ['home', 'features', 'about', 'contacts']
      let currentActive = 'home'

      // If user hit the absolute bottom of the page (within 50px)
      const isAtBottom = window.scrollY >= (document.documentElement.scrollHeight - window.innerHeight - 50)
      if (isAtBottom) {
        setActiveSection('contacts')
        return
      }

      const scrollPosition = window.scrollY + window.innerHeight / 3

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const elementTop = element.getBoundingClientRect().top + window.scrollY
          if (elementTop <= scrollPosition) {
            currentActive = section
          }
        }
      }
      setActiveSection(currentActive)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // Initialize on load

    return () => {
      authListener.subscription.unsubscribe()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [supabase.auth])

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  return (
    <>
      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div 
          onClick={() => setIsMenuOpen(false)}
          className="mobile-overlay"
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)', zIndex: 2999, backdropFilter: 'blur(3px)'
          }}
        />
      )}
      <nav className="navbar">
      <div className="container navbar-container">
        <Link href={user ? "/dashboard" : "/"} className="logo">
          <span className="logo-text">Kemeta</span>
          <span className="logo-icon"><i className="fa-solid fa-pyramid"></i></span>
        </Link>
        
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          {!isDashboard && (
            <>
              <li>
                <a href="/#home" className={`nav-link ${activeSection === 'home' ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}>{t('nav_home')}</a>
              </li>
              <li>
                <a href="/#features" className={`nav-link ${activeSection === 'features' ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}>{t('nav_features')}</a>
              </li>
              <li>
                <a href="/#about" className={`nav-link ${activeSection === 'about' ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}>{t('nav_about')}</a>
              </li>
              <li>
                <a href="/#contacts" className={`nav-link ${activeSection === 'contacts' ? 'active' : ''}`} onClick={() => setIsMenuOpen(false)}>{t('nav_contact')}</a>
              </li>
            </>
          )}

          {isDashboard && (
            <>
              <li className="dashboard-mobile-link">
                <Link href="/dashboard" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_dashboard')}</Link>
              </li>
               <li className="dashboard-mobile-link">
                <Link href="/dashboard/trips/new" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_trip')}</Link>
              </li>
              <li className="dashboard-mobile-link">
                <Link href="/dashboard/trips" className="nav-link" onClick={() => setIsMenuOpen(false)}>{language === 'ar' ? 'رحلتي' : 'My Journey'}</Link>
              </li>
              <li className="dashboard-mobile-link">
                <Link href="/dashboard/map" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_map')}</Link>
              </li>
              <li className="dashboard-mobile-link">
                <Link href="/dashboard/souvenirs" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_souvenirs')}</Link>
              </li>
            </>
          )}

          {!isDashboard && (
            <>
              <li className="mobile-only">
                <button className="btn btn-secondary trigger-login" style={{ width: '100%', justifyContent: 'center' }} onClick={(e) => { setIsMenuOpen(false); onLoginClick?.(); }}>
                  {t('nav_login')}
                </button>
              </li>
              <li className="mobile-only">
                <button className="btn btn-primary trigger-signup" style={{ width: '100%', justifyContent: 'center' }} onClick={(e) => { setIsMenuOpen(false); onSignupClick?.(); }}>
                  {t('nav_signup')}
                </button>
              </li>
            </>
          )}
        </ul>

        <div className={`nav-actions ${isMenuOpen ? 'active' : ''}`}>
          
          {!isDashboard ? (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value)}
                title="Select Language"
                className="custom-lang-select"
              >
                {langs.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down" style={{ position: 'absolute', right: '0.6rem', fontSize: '0.7rem', color: 'var(--color-gold-primary)', pointerEvents: 'none' }}></i>
            </div>
          ) : (
            <button 
              onClick={() => {
                const navCodeMapping: Record<string, string> = {
                  'English': 'en', 'Arabic': 'ar', 'French': 'fr', 'German': 'de',
                  'Spanish': 'es', 'Italian': 'it', 'Russian': 'ru', 'Chinese': 'zh'
                };
                const userLangRaw = user?.user_metadata?.language || 'Arabic';
                const nativeLangCode = navCodeMapping[userLangRaw] || 'ar';
                changeLanguage(language === 'en' ? nativeLangCode : 'en');
              }} 
              className="icon-btn" 
              title="Toggle Language"
              style={{ fontWeight: 800, fontSize: '0.90rem', padding: '0.4rem', borderRadius: '4px' }}
            >
              {(() => {
                const navCodeMapping: Record<string, string> = {
                  'English': 'en', 'Arabic': 'ar', 'French': 'fr', 'German': 'de',
                  'Spanish': 'es', 'Italian': 'it', 'Russian': 'ru', 'Chinese': 'zh'
                };
                const userLangRaw = user?.user_metadata?.language || 'Arabic';
                const nativeLangCode = navCodeMapping[userLangRaw] || 'ar';
                return language === 'en' ? nativeLangCode.toUpperCase() : 'EN';
              })()}
            </button>
          )}
          
          <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle Dark Mode">
            <i className={`fa-solid ${theme === 'dark' ? 'fa-moon' : 'fa-sun'}`} style={{ color: 'var(--color-toggle-mode)' }}></i>
          </button>
          
          {user ? (
            <div className="display-flex align-center" style={{ gap: '1rem' }}>
              <div className="display-flex align-center hide-mobile" style={{ gap: '1rem' }}>
                {!isDashboard && (
                  <Link href="/dashboard" className="btn btn-secondary">
                    {t('nav_dashboard')}
                  </Link>
                )}
                {!isDashboard && (
                  <button 
                    onClick={async () => { try { await supabase.auth.signOut() } catch(e) { console.error(e) } finally { window.location.href = '/' } }} 
                    className="btn btn-outline"
                    style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem', color: 'var(--text-main)', borderColor: 'var(--color-gold-primary)' }}
                  >
                    Sign Out
                  </button>
                )}
              </div>
              <div style={{ width: '35px', height: '35px', background: 'var(--color-gold-primary)', color: 'var(--color-black-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {user.user_metadata?.name ? user.user_metadata.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
          ) : (
            <>
              <button className="btn btn-secondary trigger-login hide-mobile" onClick={onLoginClick}>{t('nav_login')}</button>
              <button className="btn btn-primary trigger-signup hide-mobile" onClick={onSignupClick}>{t('nav_signup')}</button>
            </>
          )}
        </div>

        <button className={`hamburger ${isMenuOpen ? 'active' : ''}`} onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
      </div>
    </nav>
    <style jsx>{`
      .custom-lang-select {
        background-color: #000;
        color: #fff;
        border: 1px solid var(--color-gold-primary);
        border-radius: 6px;
        padding: 0.4rem 1.4rem 0.4rem 0.8rem;
        font-size: 0.90rem;
        font-weight: 600;
        outline: none;
        cursor: pointer;
        appearance: none;
        transition: all 0.3s ease;
      }

      .custom-lang-select:hover {
        color: var(--color-gold-primary);
        box-shadow: 0 0 10px rgba(212, 175, 55, 0.2);
      }

      .custom-lang-select option {
        background-color: #000;
        color: #fff;
        font-weight: 600;
      }

      .custom-lang-select option:hover,
      .custom-lang-select option:focus,
      .custom-lang-select option:active,
      .custom-lang-select option:checked {
        color: var(--color-gold-primary) !important;
        background-color: #111 !important;
      }
    `}</style>
    </>
  )
}
