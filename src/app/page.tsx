'use client'

import Navbar from '@/components/Navbar'
import AuthModals from '@/components/AuthModals'
import { useState, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function HomePage() {
  const [loginOpen, setLoginOpen] = useState(false)
  const [signupOpen, setSignupOpen] = useState(false)
  const { t } = useLanguage()
  const [supabase] = useState(() => createClient())
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data?.user) {
        router.push('/dashboard')
      }
    }
    checkUser()
  }, [router, supabase])

  return (
    <>
      <Navbar onLoginClick={() => setLoginOpen(true)} onSignupClick={() => setSignupOpen(true)} />

      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-title">
            {t('hero_title_1')} <span className="highlight">{t('hero_title_highlight')}</span>
          </h1>
          <p className="hero-subtitle">
            {t('hero_subtitle')}
          </p>
          <div className="hero-buttons">
            <a href="/dashboard" className="btn btn-primary btn-large">
              {t('hero_btn_start')} <i className="fa-solid fa-arrow-right"></i>
            </a>
            <a href="#features" className="btn btn-outline btn-large">
              {t('hero_btn_features')}
            </a>
          </div>
        </div>
        <div className="hero-pattern"></div>
      </section>

      {/* Features We Provide */}
      <section id="features" className="section features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t('features_title')}</h2>
            <p className="section-desc">
              {t('features_desc')}
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card glass-card">
              <div className="icon-wrapper">
                <i className="fa-solid fa-wand-magic-sparkles"></i>
              </div>
              <h3>{t('feat_ai_title')}</h3>
              <p>{t('feat_ai_desc')}</p>
            </div>

            <div className="feature-card glass-card">
              <div className="icon-wrapper">
                <i className="fa-solid fa-user-shield"></i>
              </div>
              <h3>{t('feat_guides_title')}</h3>
              <p>{t('feat_guides_desc')}</p>
            </div>

            <div className="feature-card glass-card">
              <div className="icon-wrapper">
                <i className="fa-solid fa-robot"></i>
              </div>
              <h3>{t('feat_bot_title')}</h3>
              <p>{t('feat_bot_desc')}</p>
            </div>

            <div className="feature-card glass-card">
              <div className="icon-wrapper">
                <i className="fa-solid fa-tags"></i>
              </div>
              <h3>{t('feat_price_title')}</h3>
              <p>{t('feat_price_desc')}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider"></div>

      {/* Who We Are */}
      <section id="about" className="section about">
        <div className="container about-container">
          <div className="about-content">
            <h2 className="section-title">{t('about_title')}</h2>
            <p>
              {t('about_desc_1')}
            </p>
            <p>
              {t('about_desc_2')}
            </p>
            <a href="#contacts" className="btn btn-secondary mt-4">
              {t('about_btn')} <i className="fa-solid fa-chevron-right ml-2"></i>
            </a>
          </div>
          <div className="about-image glass-card">
            {/* Using the original asset image from the PHP project */}
            <img src="/assets/guides/pexels-axp-photography-500641970-18991571.jpg" alt="" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-container">
          <div className="footer-brand">
            <h2 className="logo" style={{ marginBottom: '1rem' }}>
              SAWAH <i className="fa-solid fa-pyramid"></i>
            </h2>
            <p>{t('hero_subtitle')}</p>
            <div className="social-links mt-4">
              <a href="https://www.facebook.com/profile.php?id=61586514710485"><i className="fa-brands fa-facebook"></i></a>
              <a href="https://www.instagram.com/saww.ah/?hl=en"><i className="fa-brands fa-instagram"></i></a>
              <a href="https://www.linkedin.com/company/sawah-egypt/about/"><i className="fa-brands fa-linkedin"></i></a>
            </div>
          </div>

          <div className="footer-links">
            <div className="link-group">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#home">{t('nav_home')}</a></li>
                <li><a href="#features">{t('nav_features')}</a></li>
                <li><a href="#about">{t('nav_about')}</a></li>
              </ul>
            </div>
            <div className="link-group" id="contacts">
              <h4>{t('nav_contact')}</h4>
              <ul>
                <li><i className="fa-solid fa-envelope mr-2"></i> support@sawah.com</li>
                <li><i className="fa-solid fa-phone mr-2"></i> +20 123 456 7890</li>
                <li><i className="fa-solid fa-location-dot mr-2"></i> Cairo, Egypt</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 SAWAH. All rights reserved.</p>
        </div>
      </footer>

      {/* Auth Modals for Login/Signup in place of redirects */}
      <AuthModals
        loginOpen={loginOpen}
        signupOpen={signupOpen}
        setLoginOpen={setLoginOpen}
        setSignupOpen={setSignupOpen}
      />
    </>
  )
}

