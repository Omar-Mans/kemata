'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

interface AuthModalsProps {
  loginOpen: boolean
  signupOpen: boolean
  setLoginOpen: (val: boolean) => void
  setSignupOpen: (val: boolean) => void
}

export default function AuthModals({ loginOpen, signupOpen, setLoginOpen, setSignupOpen }: AuthModalsProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [country, setCountry] = useState('')
  const [primaryLanguage, setPrimaryLanguage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [supabase] = useState(() => createClient())
  const { t } = useLanguage()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(signInError.message)
      setLoading(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, primaryLanguage, country } }
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
    } else if (!data.session) {
      // If email confirmation is enabled in Supabase, sign up succeeds but there's no session until clicked.
      setError('Success! Please check your email to confirm your account. (Or disable Email Confirmation in Supabase Settings)')
      setLoading(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <>
      {/* Login Modal */}
      <div className={`modal-overlay ${loginOpen ? 'active' : ''}`} id="loginModal">
        <div className="modal-container">
          <button className="modal-close" onClick={() => setLoginOpen(false)}>&times;</button>
          
          <div className="modal-header">
            <p className="modal-logo" style={{ color: 'var(--text-dark)' }}>
              SAWAH <i className="fa-solid fa-pyramid"></i>
            </p>
            <h2>Welcome Back</h2>
          </div>

          <form onSubmit={handleLogin}>
            <div className="modal-fields-scroll">
              <div className="form-group">
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input" placeholder={t('plh_email')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
              <div className="form-group">
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" placeholder={t('plh_pass')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
            </div>

            <div className="form-actions display-flex justify-between align-center" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
              <label style={{ cursor: 'pointer', color: 'var(--text-dark)' }}>
                <input type="checkbox" /> <span>{t('lbl_remember_me')}</span>
              </label>
              <a href="#">{t('lbl_forgot_pass')}</a>
            </div>

            {error && <div className="form-error" style={{ display: 'block' }}>{error}</div>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? t('lbl_processing') : t('lbl_login')}
            </button>
          </form>

          <div className="switch-modal">
            <span style={{ color: 'var(--text-dark)' }}>{t('lbl_dont_have_acc')} </span>
            <a onClick={() => { setLoginOpen(false); setSignupOpen(true); }}>{t('lbl_signup')}</a>
          </div>
        </div>
      </div>

      {/* Signup Modal */}
      <div className={`modal-overlay ${signupOpen ? 'active' : ''}`} id="signupModal">
        <div className="modal-container">
          <button className="modal-close" onClick={() => setSignupOpen(false)}>&times;</button>

          <div className="modal-header">
            <p className="modal-logo" style={{ color: 'var(--text-dark)' }}>
              SAWAH <i className="fa-solid fa-pyramid"></i>
            </p>
            <h2>{t('lbl_join_header')}</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-dark)', marginTop: '0.5rem' }}>
              {t('lbl_join_desc')}
            </p>
          </div>

          <form onSubmit={handleSignup}>
            <div className="modal-fields-scroll">
              <div className="form-group">
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" placeholder={t('plh_name')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
              <div className="form-group">
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="form-input" placeholder={t('plh_email')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
              <div className="form-group">
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" placeholder={t('plh_pass')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
              <div className="form-group">
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="form-input" placeholder={t('plh_confirm_pass')} style={{ fontSize: '16px', color: 'var(--text-dark)' }} required />
              </div>
              <div className="form-group">
                <select value={primaryLanguage} onChange={e => setPrimaryLanguage(e.target.value)} className="form-input" required>
                  <option value="" disabled>{t('ph_lang')}</option>
                  <option value="English">{t('lang_en')}</option>
                  <option value="Arabic">{t('lang_ar')}</option>
                  <option value="French">{t('lang_fr')}</option>
                  <option value="German">{t('lang_de')}</option>
                  <option value="Spanish">{t('lang_es')}</option>
                  <option value="Italian">{t('lang_it')}</option>
                  <option value="Russian">{t('lang_ru')}</option>
                  <option value="Chinese">{t('lang_zh')}</option>
                </select>
              </div>
              <div className="form-group">
                <select value={country} onChange={e => setCountry(e.target.value)} className="form-input" required>
                  <option value="" disabled>{t('ph_country')}</option>
                  <option value="USA">{t('country_usa')}</option>
                  <option value="UK">{t('country_uk')}</option>
                  <option value="Canada">{t('country_canada')}</option>
                  <option value="Germany">{t('country_germany')}</option>
                  <option value="France">{t('country_france')}</option>
                  <option value="Saudi Arabia">{t('country_ksa')}</option>
                  <option value="UAE">{t('country_uae')}</option>
                  <option value="Italy">{t('country_italy')}</option>
                  <option value="Spain">{t('country_spain')}</option>
                  <option value="Russia">{t('country_russia')}</option>
                  <option value="China">{t('country_china')}</option>
                  <option value="Australia">{t('country_australia')}</option>
                  <option value="Other">{t('country_other')}</option>
                </select>
              </div>
            </div>

            {error && <div className="form-error" style={{ display: 'block' }}>{error}</div>}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? t('lbl_processing') : t('lbl_signup')}
            </button>
          </form>

          <div className="switch-modal">
            <span style={{ color: 'var(--text-dark)' }}>{t('lbl_already_acc')} </span>
            <a onClick={() => { setSignupOpen(false); setLoginOpen(true); }}>{t('lbl_login')}</a>
          </div>
        </div>
      </div>
    </>
  )
}
