'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function DashboardClient({ user: initialUser, trips }: { user: any, trips: any[] }) {
  const { t, language } = useLanguage()
  const [supabase] = useState(() => createClient())
  const [user, setUser] = useState(initialUser)
  
  const [activeTrip, setActiveTrip] = useState<any>(null)
  const [completedActs, setCompletedActs] = useState<string[]>([])
  const [progress, setProgress] = useState(0)
  const [nextActivity, setNextActivity] = useState<any>(null)

  // Onboarding states
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [setupCountry, setSetupCountry] = useState('')
  const [setupLang, setSetupLang] = useState('')
  const [onboardingLoading, setOnboardingLoading] = useState(false)

  const triggerWelcomeEmail = async (currentUser: any) => {
    if (!currentUser?.email) return
    try {
      console.log('Attempting to trigger welcome email for:', currentUser.email);
      const emailRes = await fetch('/api/auth/welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: currentUser.email, 
          name: currentUser.user_metadata?.name 
        })
      })
      
      const emailData = await emailRes.json();
      console.log('Welcome Email API Status:', emailRes.status, emailData);

      // Even if email fails (e.g. sandbox), we update the flag so we don't spam the API
      if (emailRes.ok || emailRes.status === 403 || emailRes.status === 400) {
        const { data: { user: updatedUser } } = await supabase.auth.updateUser({
          data: { welcome_sent: true }
        })
        if (updatedUser) setUser(updatedUser)
      }
    } catch (e) {
      console.error('Failed to trigger welcome email:', e)
    }
  }

  const handleCompleteSetup = async () => {
    if (!setupCountry || !setupLang) return
    setOnboardingLoading(true)

    try {
      // 1. Update User Metadata in Supabase
      const { data: { user: updatedUser }, error: updateError } = await supabase.auth.updateUser({
        data: { 
          country: setupCountry, 
          primaryLanguage: setupLang,
          welcome_sent: true 
        }
      })

      if (updateError) throw updateError
      setUser(updatedUser)
      setShowOnboarding(false)

      // 2. Trigger Welcome Email
      await triggerWelcomeEmail(updatedUser)

    } catch (err) {
      console.error('Error during onboarding:', err)
    } finally {
      setOnboardingLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      // Check for missing data (Social Login users)
      if (!user.user_metadata?.country || !user.user_metadata?.primaryLanguage) {
        setShowOnboarding(true)
      } 
      // User has data but hasn't received welcome email yet (First-time dashboard visit)
      else if (!user.user_metadata?.welcome_sent) {
        triggerWelcomeEmail(user)
      }
    }
  }, [user])

  useEffect(() => {
    const storedTrip = localStorage.getItem('sawah_trip')
    const storedActs = localStorage.getItem('sawah_completed_activities')
    
    if (storedTrip) {
      const parsedTrip = JSON.parse(storedTrip)
      setActiveTrip(parsedTrip)
      
      const parsedActs = storedActs ? JSON.parse(storedActs) : []
      setCompletedActs(parsedActs)
      
      let totalActivities = 0
      let nextFound: any = null

      if (parsedTrip.days) {
        for (const day of parsedTrip.days) {
          for (const act of day.activities) {
            totalActivities++
            if (!nextFound && !parsedActs.includes(act.title)) {
              nextFound = { ...act, dayNum: day.day_num }
            }
          }
        }
      }

      setNextActivity(nextFound)
      setProgress(totalActivities > 0 ? Math.round((parsedActs.length / totalActivities) * 100) : 0)
    }
  }, [])

  return (
    <main id="main-content" className="modern-content" style={{ paddingTop: '80px', minHeight: '80vh' }}>
      <div id="overview-section">
        <header className="dashboard-hero">
          <h1 className="hero-heading">
            <span>{t('dash_welcome')}</span><br />
            <span className="text-gold" style={{ color: 'var(--color-gold-primary)' }}>{t('dash_welcome_gold')}</span>
          </h1>
          <p className="hero-sub">
            {t('dash_sub')}
          </p>
        </header>

        <section className="container" style={{ marginBottom: '3rem' }}>
          {activeTrip ? (
            <div className="glass-card current-trip-card" style={{ padding: '2.5rem', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '25px', flexDirection: language === 'ar' ? 'row-reverse' : 'row', width: '100%' }}>
                <div style={{ textAlign: language === 'ar' ? 'right' : 'left', flex: '1 1 min-content' }}>
                  <span className="badge-gold" style={{ marginBottom: '1rem', display: 'inline-block', background: 'var(--color-gold-primary)', color: '#000', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 800, fontSize: '0.8rem' }}>
                    {language === 'ar' ? 'رحلتك الحالية' : 'Active Journey'}
                  </span>
                  <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)', wordBreak: 'break-word', lineHeight: '1.2' }}>
                    {activeTrip.title}
                  </h2>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center', flexDirection: language === 'ar' ? 'row-reverse' : 'row' }}>
                  <Link href="/dashboard/trips/new" className="btn btn-secondary" style={{ padding: '12px 24px', borderRadius: '50px', textDecoration: 'none', fontWeight: 600, flex: '1 1 auto', textAlign: 'center' }}>
                    <i className="fa-solid fa-plus"></i> {language === 'ar' ? 'خطة جديدة' : 'New Trip'}
                  </Link>
                  <Link href={`/dashboard/trips/${activeTrip.trip_id}`} className="btn btn-primary" style={{ padding: '12px 30px', borderRadius: '50px', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontWeight: 700, flex: '1 1 auto', textAlign: 'center' }}>
                    <i className="fa-solid fa-bolt"></i> {language === 'ar' ? 'استكمال الرحلة' : 'Resume Trip'}
                  </Link>
                </div>
              </div>

              {/* Progress Tracker */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{language === 'ar' ? 'مستوى الإنجاز' : 'Trip Progress'}</span>
                  <span style={{ fontWeight: 800, color: 'var(--color-gold-primary)' }}>{progress}%</span>
                </div>
                <div style={{ width: '100%', height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #d4af37, #f3e5ab)', borderRadius: '10px', transition: 'width 0.5s ease-out' }}></div>
                </div>
              </div>

              {/* Upcoming Activity Box */}
              {nextActivity ? (
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', padding: '20px', background: 'rgba(212,175,55,0.05)', borderRadius: '16px', borderLeft: '4px solid var(--color-gold-primary)' }}>
                  <div style={{ width: '50px', height: '50px', background: 'var(--color-gold-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontSize: '1.5rem', flexShrink: 0 }}>
                    <i className="fa-solid fa-location-arrow"></i>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-gold-hover)', fontWeight: 700, textTransform: 'uppercase' }}>
                      {language === 'ar' ? 'الوجهة القادمة' : 'Up Next'} • Day {nextActivity.dayNum}
                    </span>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '4px 0', color: 'var(--text-main)' }}>{nextActivity.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{nextActivity.desc}</p>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-gold-primary)', fontWeight: 700 }}>
                  <i className="fa-solid fa-check-circle" style={{ fontSize: '2rem', marginBottom: '10px' }}></i>
                  <p>{language === 'ar' ? 'أتممت جميع أنشطة الرحلة بنجاح!' : 'You have completed all activities!'}</p>
                </div>
              )}

            </div>
          ) : (
            <div className="glass-card empty-trip-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', padding: '2.5rem', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
              <div className="card-content" style={{ zIndex: 2 }}>
                <h2 style={{ fontSize: '2.5rem', color: 'var(--color-gold-primary)', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
                  {t('dash_empty_title')}
                </h2>
                <p style={{ color: 'var(--text-secondry)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                  {t('dash_empty_desc')}
                </p>
                <Link href="/dashboard/trips/new" className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '50px', display: 'flex', gap: '10px', alignItems: 'center', textDecoration: 'none', fontWeight: 700, width: 'fit-content' }}>
                  <span>{t('dash_gen_trip')}</span> <i className="fa-solid fa-wand-magic-sparkles"></i>
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="section safety-section">
        <div className="container">
          <h2 className="section-title text-center" style={{ color: 'var(--color-gold-primary)' }}>{t('safety_title')}</h2>
          <p className="section-desc text-center" style={{ maxWidth: '700px', margin: '0 auto 3rem auto' }}>{t('safety_desc')}</p>

          <div className="glass-card emergency-row">
            <h3 className="emergency-header">
              <i className="fa-solid fa-triangle-exclamation"></i> <span>{t('emer_title')}</span>
            </h3>
            <div className="emergency-grid">
              <div className="contact-item">
                <span style={{ display: 'block', color: 'var(--text-secondry)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{t('emer_police')}</span>
                <strong style={{ fontFamily: 'var(--font-heading)', letterSpacing: '1px', fontSize: '1.8rem', color: 'var(--text-dark)' }}>126</strong>
              </div>
              <div className="contact-item">
                <span style={{ display: 'block', color: 'var(--text-secondry)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{t('emer_ambulance')}</span>
                <strong style={{ fontFamily: 'var(--font-heading)', letterSpacing: '1px', fontSize: '1.8rem', color: 'var(--text-dark)' }}>123</strong>
              </div>
              <div className="contact-item">
                <span style={{ display: 'block', color: 'var(--text-secondry)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{t('emer_sawah')}</span>
                <strong style={{ fontFamily: 'var(--font-heading)', letterSpacing: '1px', fontSize: '1.8rem', color: 'var(--text-dark)' }}>+20 123 456 7890</strong>
              </div>
            </div>
          </div>

          <div className="support-grid">
            <div className="glass-card support-card">
              <h3 style={{ marginBottom: '1.5rem' }}><i className="fa-regular fa-comments"></i> <span>{t('support_quick')}</span></h3>
              <div className="support-actions">
                <button className="btn btn-secondary support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
                  <i className="fa-solid fa-robot"></i> <span>{t('support_chat')}</span>
                </button>
                <button className="btn btn-secondary support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
                  <i className="fa-solid fa-phone"></i> <span>{t('support_call')}</span>
                </button>
                <button className="btn btn-secondary support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
                  <i className="fa-solid fa-headset"></i> <span>{t('support_callback')}</span>
                </button>
              </div>
              <div className="availability-note">
                <strong>{t('support_avail')}</strong>
                <p style={{ fontSize: '0.9rem', marginTop: '0.3rem' }}>{t('support_langs')}</p>
              </div>
            </div>

            <div className="glass-card support-card">
              <h3 style={{ marginBottom: '1.5rem' }}><i className="fa-regular fa-file-lines"></i> <span>{t('report_title')}</span></h3>
              <form className="report-form">
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-dark)' }}>{t('report_type')}</label>
                  <select className="form-input" style={{ width: '100%', padding: '1rem', borderRadius: '12px', background: 'var(--glass-bg)', color: 'var(--color-text-dark-second)', border: '1px solid var(--color-gold-hover)' }}>
                    <option>{t('opt_scam')}</option>
                    <option>{t('opt_harass')}</option>
                    <option>{t('opt_qual')}</option>
                    <option>{t('opt_other')}</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-dark)' }}>{t('report_loc')}</label>
                  <input type="text" className="form-input" placeholder={t('report_loc')} style={{ width: '100%', padding: '1rem', borderRadius: '12px', background: 'var(--glass-bg)', color: 'var(--color-text-dark-second)', border: '1px solid var(--color-gold-hover)' }} />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-dark)' }}>{t('report_desc')}</label>
                  <textarea className="form-input" rows={3} placeholder={t('report_desc')} style={{ width: '100%', padding: '1rem', borderRadius: '12px', background: 'var(--glass-bg)', color: 'var(--color-text-dark-second)', border: '1px solid var(--color-gold-hover)' }}></textarea>
                </div>
                <button type="button" className="btn btn-primary" style={{ width: '100%', padding: '1rem', borderRadius: '12px' }}>{t('report_btn')}</button>
              </form>
            </div>
          </div>

          <div className="glass-card tips-container">
            <h3 style={{ marginBottom: '1.5rem' }}><i className="fa-solid fa-shield-halved"></i> <span>{t('tips_title')}</span></h3>
            <div className="tips-grid">
              <div className="tip-column">
                <h4 style={{ color: 'var(--color-gold-primary)', borderBottom: '1.5px solid var(--color-gold-primary)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>{t('tip_money_title')}</h4>
                <ul className="tip-list">
                  <li>{t('tip_money_1')}</li>
                  <li>{t('tip_money_2')}</li>
                  <li>{t('tip_money_3')}</li>
                </ul>
              </div>
              <div className="tip-column">
                <h4 style={{ color: 'var(--color-gold-primary)', borderBottom: '1.5px solid var(--color-gold-primary)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>{t('tip_transport_title')}</h4>
                <ul className="tip-list">
                  <li>{t('tip_transport_1')}</li>
                  <li>{t('tip_transport_2')}</li>
                  <li>{t('tip_transport_3')}</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="scams-container glass-card">
            <h3 style={{ marginBottom: '1.5rem' }}>{t('scam_title')}</h3>
            <div className="scam-card">
              <h4 className="scam-title">{t('scam_closed_title')}</h4>
              <p style={{ marginBottom: '0.5rem', color: 'var(--text-dark)' }}>{t('scam_closed_desc')}</p>
              <p><strong style={{ color: 'var(--text-dark)' }}>{t('scam_closed_sol')}</strong></p>
            </div>
            <div className="scam-card">
              <h4 className="scam-title">{t('scam_gift_title')}</h4>
              <p style={{ marginBottom: '0.5rem', color: 'var(--text-dark)' }}>{t('scam_gift_desc')}</p>
              <p><strong style={{ color: 'var(--text-dark)' }}>{t('scam_gift_sol')}</strong></p>
            </div>
          </div>
        </div>
      </section>

      {/* ONBOARDING MODAL (FOR MISSING METADATA) */}
      {showOnboarding && (
        <div className="onboarding-overlay">
          <div className="onboarding-card glass-card">
            <div className="onboarding-header">
              <h2>{language === 'ar' ? 'أكمل ملفك الشخصي' : 'Complete Your Profile'}</h2>
              <p>{language === 'ar' ? 'ساعدنا في تخصيص رحلتك عبر مصر.' : 'Help us personalize your journey through Egypt.'}</p>
            </div>
            
            <div className="onboarding-form">
              <div className="input-group">
                <label style={{ color: '#fff' }}>{language === 'ar' ? 'اللغة الأم' : 'Native Language'}</label>
                <select 
                  value={setupLang} 
                  onChange={(e) => setSetupLang(e.target.value)} 
                  required
                  style={{ backgroundColor: '#ffffff', color: '#000000', fontWeight: 'bold' }}
                >
                  <option value="" disabled style={{ color: '#666' }}>Select Native Language</option>
                  <option value="English">English</option>
                  <option value="Arabic">Arabic</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Spanish">Spanish</option>
                </select>
              </div>

              <div className="input-group">
                <label style={{ color: '#fff' }}>{language === 'ar' ? 'بلد الإقامة' : 'Country of Residence'}</label>
                <select 
                  value={setupCountry} 
                  onChange={(e) => setSetupCountry(e.target.value)} 
                  required
                  style={{ backgroundColor: '#ffffff', color: '#000000', fontWeight: 'bold' }}
                >
                  <option value="" disabled style={{ color: '#666' }}>Select Country</option>
                  <option value="USA">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="Saudi Arabia">Saudi Arabia</option>
                  <option value="UAE">United Arab Emirates</option>
                  <option value="Egypt">Egypt</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <button 
                className="btn btn-primary onboarding-btn" 
                onClick={handleCompleteSetup}
                disabled={onboardingLoading || !setupCountry || !setupLang}
              >
                {onboardingLoading ? (language === 'ar' ? 'جاري الحفظ...' : 'SAVING...') : (language === 'ar' ? 'ابدأ الاستكشاف' : 'START EXPLORING')}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .onboarding-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(10px);
          z-index: 5000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .onboarding-card {
          width: 100%;
          max-width: 500px;
          padding: 40px;
          border-radius: 30px;
          border: 1px solid rgba(212,175,55,0.4);
          animation: modalFadeIn 0.5s ease-out;
          background: rgba(20,20,20,0.9);
        }

        @keyframes modalFadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .onboarding-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .onboarding-header h2 {
          font-family: 'Cairo', sans-serif;
          color: var(--color-gold-primary);
          font-size: 2.2rem;
          margin-bottom: 10px;
        }

        .onboarding-header p {
          color: #ccc;
        }

        .onboarding-form {
          display: flex;
          flex-direction: column;
          gap: 25px;
        }

        .input-group label {
          display: block;
          margin-bottom: 10px;
          color: #fff;
          font-weight: 700;
          font-size: 1rem;
        }

        .onboarding-form select {
          width: 100%;
          padding: 15px 20px;
          border-radius: 12px;
          border: 2px solid var(--color-gold-primary);
          font-size: 1rem;
          outline: none;
          transition: all 0.3s;
        }

        .onboarding-btn {
          margin-top: 15px;
          height: 60px;
          font-size: 1.1rem;
          font-weight: 800;
          letter-spacing: 1px;
        }
      `}</style>
    </main>
  )
}
