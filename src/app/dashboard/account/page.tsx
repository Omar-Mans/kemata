'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User } from '@supabase/supabase-js'

export default function AccountPage() {
  const { t, language, changeLanguage } = useLanguage()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState('dark')
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    // Determine current theme
    const savedTheme = localStorage.getItem('theme') || 'dark'
    setTheme(savedTheme)

    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (data?.session?.user) {
        setUser(data.session.user)
      }
      setLoading(false)
    }

    fetchUser()
  }, [supabase])

  const toggleTheme = (newTheme: string) => {
    if (newTheme === theme) return
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (loading) {
    return (
      <main id="main-content" className="modern-content" style={{ paddingTop: '80px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--color-gold-primary)', fontSize: '2rem' }}>
          <i className="fa-solid fa-circle-notch fa-spin"></i>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" className="modern-content" style={{ paddingTop: '80px', minHeight: '80vh' }}>
      <div id="overview-section">
        <header className="dashboard-hero" style={{ marginBottom: '2rem' }}>
          <h1 className="hero-heading" style={{ fontSize: '2.5rem' }}>
            <span className="text-gold" style={{ color: 'var(--color-gold-primary)' }}>{t('acc_title')}</span>
          </h1>
          <p className="hero-sub">
            {t('acc_desc')}
          </p>
        </header>

        <section className="container" style={{ marginBottom: '4rem', display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
          
          {/* Profile Section */}
          <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-regular fa-id-badge" style={{ color: 'var(--color-gold-primary)' }}></i> {t('acc_profile')}
            </h3>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
              <div style={{ 
                width: '100px', 
                height: '100px', 
                background: 'linear-gradient(135deg, var(--color-gold-primary), var(--color-gold-hover))', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '2.5rem', 
                fontWeight: 'bold', 
                color: '#111',
                boxShadow: '0 8px 32px rgba(212,175,55,0.3)',
                flexShrink: 0
              }}>
                {user?.user_metadata?.name ? user.user_metadata.name.charAt(0).toUpperCase() : 'U'}
              </div>
              
              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>{t('acc_name')}</label>
                  <div style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700, padding: '0.8rem 1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    {user?.user_metadata?.name || 'User'}
                  </div>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>{t('acc_email')}</label>
                  <div style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700, padding: '0.8rem 1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    {user?.email || 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-solid fa-sliders" style={{ color: 'var(--color-gold-primary)' }}></i> {t('acc_prefs')}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Language Preference */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                <div>
                  <h4 style={{ color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '0.2rem' }}>{t('acc_app_lang')}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Choose the language used for the dashboard.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '50px', border: '1px solid var(--glass-border)' }}>
                  <button 
                    onClick={() => changeLanguage('en')}
                    style={{ 
                      padding: '0.6rem 1.5rem', 
                      borderRadius: '50px', 
                      fontWeight: 700,
                      background: language === 'en' ? 'var(--color-gold-primary)' : 'transparent',
                      color: language === 'en' ? '#111' : 'var(--text-main)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => changeLanguage('ar')}
                    style={{ 
                      padding: '0.6rem 1.5rem', 
                      borderRadius: '50px', 
                      fontWeight: 700,
                      background: language === 'ar' ? 'var(--color-gold-primary)' : 'transparent',
                      color: language === 'ar' ? '#111' : 'var(--text-main)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      fontFamily: 'var(--font-heading)'
                    }}
                  >
                    العربية
                  </button>
                </div>
              </div>

              {/* Theme Preference */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <div>
                  <h4 style={{ color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '0.2rem' }}>{t('acc_theme')}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Adjust the visual appearance of the application.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '50px', border: '1px solid var(--glass-border)' }}>
                  <button 
                    onClick={() => toggleTheme('light')}
                    style={{ 
                      padding: '0.6rem 1.5rem', 
                      borderRadius: '50px', 
                      fontWeight: 700,
                      background: theme === 'light' ? 'var(--color-gold-primary)' : 'transparent',
                      color: theme === 'light' ? '#111' : 'var(--text-main)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <i className="fa-solid fa-sun"></i> {t('acc_theme_light')}
                  </button>
                  <button 
                    onClick={() => toggleTheme('dark')}
                    style={{ 
                      padding: '0.6rem 1.5rem', 
                      borderRadius: '50px', 
                      fontWeight: 700,
                      background: theme === 'dark' ? 'var(--color-gold-primary)' : 'transparent',
                      color: theme === 'dark' ? '#111' : 'var(--text-main)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <i className="fa-solid fa-moon"></i> {t('acc_theme_dark')}
                  </button>
                </div>
              </div>
              
            </div>
          </div>

          {/* Security & Actions Section */}
          <div className="glass-card" style={{ padding: '2.5rem', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-solid fa-shield-halved" style={{ color: 'var(--color-gold-primary)' }}></i> {t('acc_security')}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button className="btn btn-outline" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', padding: '1rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 600 }}>
                <i className="fa-solid fa-key"></i> {t('acc_reset_pass')}
              </button>
              
              <button 
                onClick={handleSignOut}
                className="btn btn-secondary" 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  gap: '10px', 
                  padding: '1rem', 
                  borderRadius: '12px', 
                  fontSize: '1.1rem', 
                  fontWeight: 600,
                  marginTop: '1rem',
                  background: 'rgba(220, 53, 69, 0.1)',
                  color: '#ff6b6b',
                  borderColor: 'rgba(220, 53, 69, 0.2)'
                }}
              >
                <i className="fa-solid fa-arrow-right-from-bracket"></i> {t('acc_signout')}
              </button>
            </div>
          </div>

        </section>
      </div>
    </main>
  )
}
