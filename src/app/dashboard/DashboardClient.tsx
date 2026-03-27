'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'

export default function DashboardClient({ user, trips }: { user: any, trips: any[] }) {
  const { t } = useLanguage()
  const hasTrip = trips && trips.length > 0
  const trip = hasTrip ? trips[0] : null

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
          {hasTrip ? (
            <div className="glass-card current-trip-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2.5rem', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
              <div className="card-content" style={{ zIndex: 2 }}>
                <span className="badge-gold" style={{ marginBottom: '1rem', display: 'inline-block', background: 'var(--color-gold-primary)', color: '#000', padding: '0.3rem 0.8rem', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.8rem' }}>{t('dash_active_trip')}</span>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
                  {trip.title || 'Trip to Egypt'}
                </h2>
                <p style={{ color: 'var(--text-secondry)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                  <i className="fa-solid fa-calendar-days" style={{ color: 'var(--color-gold-primary)', marginRight: '0.5rem' }}></i>
                  {trip.duration || 3} <span>{t('dash_days_in_egypt')}</span>
                </p>
                <Link href={`/trips/${trip.id}`} className="btn btn-primary">
                  <span>{t('dash_view_itinerary')}</span> <i className="fa-solid fa-arrow-right" style={{ marginLeft: '0.5rem' }}></i>
                </Link>
              </div>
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
                <Link href="/#features" className="btn btn-primary hover:bg-[var(--color-gold-hover)]">
                  <span>{t('dash_gen_trip')}</span> <i className="fa-solid fa-wand-magic-sparkles" style={{ marginLeft: '0.5rem' }}></i>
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
                <button className="btn btn-outline support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
                  <i className="fa-solid fa-robot"></i> <span>{t('support_chat')}</span>
                </button>
                <button className="btn btn-outline support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
                  <i className="fa-solid fa-phone"></i> <span>{t('support_call')}</span>
                </button>
                <button className="btn btn-outline support-btn" style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', justifyContent: 'flex-start', borderRadius: '12px', fontWeight: 600 }}>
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
                <button type="button" className="submit-report-btn">{t('report_btn')}</button>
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
    </main>
  )
}
