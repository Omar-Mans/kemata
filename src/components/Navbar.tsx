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
  const supabase = createClient()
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
      const { data } = await supabase.auth.getUser()
      if (data?.user) {
        setUser(data.user)
      }
    }
    fetchUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null)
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
    <nav className="navbar">
      <div className="container navbar-container">
        <Link href="/" className="logo">
          <span className="logo-text">SAWAH</span>
          <span className="logo-icon"><i className="fa-solid fa-pyramid"></i></span>
        </Link>
        
        <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          {!isDashboard ? (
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
          ) : (
            <>
              <li>
                <Link href="/dashboard" className="nav-link active" onClick={() => setIsMenuOpen(false)}>{t('nav_dashboard')}</Link>
              </li>
              <li>
                <Link href="/services#trip" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_trip')}</Link>
              </li>
              <li>
                <Link href="/services#map" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_map')}</Link>
              </li>
              <li>
                <Link href="/services#guides" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_guides')}</Link>
              </li>
              <li>
                <Link href="/services#souvenirs" className="nav-link" onClick={() => setIsMenuOpen(false)}>{t('nav_souvenirs')}</Link>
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
          {user && (
            <>
              <li className="mobile-only">
                <Link href="/dashboard" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }} onClick={() => setIsMenuOpen(false)}>
                  {t('nav_dashboard')}
                </Link>
              </li>
              {!isDashboard && (
                <li className="mobile-only">
                  <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }} onClick={async () => { try { await supabase.auth.signOut() } catch(e) { console.error(e) } finally { window.location.href = '/' } }}>
                    Sign Out
                  </button>
                </li>
              )}
            </>
          )}
        </ul>

        <div className={`nav-actions ${isMenuOpen ? 'active' : ''}`}>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setLangOpen(!langOpen)} className="icon-btn" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{language.toUpperCase()}</span>
              <i className="fa-solid fa-chevron-down" style={{ fontSize: '0.7rem' }}></i>
            </button>
            
            {langOpen && (
              <div style={{ 
                position: 'absolute', top: '100%', right: 0, marginTop: '15px', 
                minWidth: '80px', display: 'flex', flexDirection: 'column', gap: '0.2rem',
                backgroundColor: 'var(--color-navbar)', border: '1px solid var(--color-gold-primary)', 
                borderRadius: '8px', padding: '0.5rem', zIndex: 2000, boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                backdropFilter: 'blur(10px)'
              }}>
                {langs.map(l => (
                  <button 
                    key={l.code}
                    onClick={() => { changeLanguage(l.code); setLangOpen(false); }}
                    style={{
                      background: 'transparent', border: 'none', 
                      color: language === l.code ? 'var(--color-gold-primary)' : 'var(--text-main)',
                      fontWeight: language === l.code ? 700 : 500, fontFamily: 'var(--font-body)',
                      cursor: 'pointer', padding: '8px 10px', textAlign: 'center', transition: '0.3s',
                      borderRadius: '4px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-black-bg)'
                      e.currentTarget.style.backgroundColor = 'var(--color-gold-primary)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = language === l.code ? 'var(--color-gold-primary)' : 'var(--text-main)'
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle Dark Mode">
            <i className={`fa-solid ${theme === 'dark' ? 'fa-moon' : 'fa-sun'}`} style={{ color: 'var(--color-toggle-mode)' }}></i>
          </button>
          
          {user ? (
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
              {isDashboard && (
                <div style={{ width: '35px', height: '35px', background: 'var(--color-gold-primary)', color: 'var(--color-black-bg)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {user.user_metadata?.name ? user.user_metadata.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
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
  )
}
