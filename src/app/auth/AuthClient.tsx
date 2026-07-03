'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useLanguage } from '@/contexts/LanguageContext'
import Link from 'next/link'
import Image from 'next/image'
import { getURL } from '@/utils/url'

export default function AuthClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t, language } = useLanguage()

  const [isSignIn, setIsSignIn] = useState(true)
  const [isForgotPassword, setIsForgotPassword] = useState(false)

  // State for forms
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [country, setCountry] = useState('')
  const [primaryLanguage, setPrimaryLanguage] = useState('')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [otpToken, setOtpToken] = useState('')
  const [supabase] = useState(() => createClient())

  useEffect(() => {
    const type = searchParams.get('type')
    if (type === 'signup') {
      setIsSignIn(false)
    } else {
      setIsSignIn(true)
    }
  }, [searchParams])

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

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setError('')
    setLoading(true)
    const { error: socialError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${getURL()}/auth/callback`
      }
    })
    if (socialError) {
      setError(socialError.message)
      setLoading(false)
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
      options: { 
        data: { name, primaryLanguage, country },
        redirectTo: `${getURL()}/auth/callback`
      }
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
    } else {
      // Switch to Verification Mode
      setIsVerifying(true)
      setLoading(false)
      setError('') // Clear any error since we succeeded in sending
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otpToken,
      type: 'signup'
    })

    if (verifyError) {
      setError(verifyError.message)
      setLoading(false)
    } else {
      window.location.href = '/dashboard'
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${getURL()}/auth/reset-password`,
    })
    if (resetError) {
      setError(resetError.message)
      setLoading(false)
    } else {
      setError('Check your email for the password reset link.')
      setLoading(false)
    }
  }

  return (
    <>
      {/* Sleek, Integrated Back Link (Always on Top) */}
      <Link 
        href="/" 
        className="back-link-integrated" 
        style={{ [language === 'ar' ? 'right' : 'left']: '30px' }}
        title={t('lbl_back_home') || 'Back to Home'}
      >
        <i className={`fa-solid ${language === 'ar' ? 'fa-long-arrow-right' : 'fa-long-arrow-left'}`}></i>
        <span>{t('lbl_back_home') || 'Back to Home'}</span>
      </Link>

      {loading && (
        <div className="global-loader">
          <div className="spinner"></div>
        </div>
      )}
      <div className={`auth-container ${isSignIn ? 'sign-in-mode' : 'sign-up-mode'}`}>

        {/* === SIGN IN / FORGOT PASSWORD FORM (LEFT HALF) === */}
        <div className="auth-form-container sign-in-container">
          {isForgotPassword ? (
            <form className="auth-form" onSubmit={handleForgotPassword} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              <h1>{t('lbl_reset_password') || 'Reset Password'}</h1>
              <span className="auth-subtitle">{t('lbl_enter_email_reset') || 'Enter your email and we\'ll send a reset link'}</span>
              
              <div className="input-group">
                <input type="email" placeholder={t('plh_email') || 'Enter E-mail'} value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (t('lbl_processing') || 'SENDING...') : (t('lbl_reset_password_btn') || 'SEND RESET LINK')}
              </button>
              
              <button type="button" className="forgot-password" onClick={() => setIsForgotPassword(false)}>
                {t('lbl_back_to_signin') || 'Back to Sign In'}
              </button>
              
              {error && <p className="auth-error">{error}</p>}
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleLogin} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              <h1>{t('lbl_sign_in') || 'Sign In'}</h1>

              <div className="social-container">
                <button type="button" className="social-btn" onClick={() => handleSocialLogin('google')}>
                  <img src="/assets/guides/Google.png" alt="Google" className="social-icon-img" />
                </button>
                <button type="button" className="social-btn" onClick={() => handleSocialLogin('apple')}>
                  <img src="/assets/guides/Apple.png" alt="Apple" className="social-icon-img" />
                </button>
              </div>

              <span className="auth-subtitle">{t('lbl_sign_in_with_email') || 'Sign in With Email & Password'}</span>

              <div className="input-group">
                <input type="email" placeholder={t('plh_email') || 'Enter E-mail'} value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="input-group">
                <input type="password" placeholder={t('plh_pass') || 'Enter Password'} value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <button type="button" className="forgot-password" onClick={() => setIsForgotPassword(true)}>
                {t('lbl_forgot_pass') || 'Forget Password?'}
              </button>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (t('lbl_processing') || 'PROCESSING...') : (t('lbl_sign_in') || 'SIGN IN')}
              </button>

              {error && isSignIn && <p className="auth-error">{error}</p>}

              {/* Mobile Switch (Hidden on Desktop) */}
              <div className="mobile-switch">
                <span>{t('lbl_dont_have_acc') || 'Don\'t have an account?'}</span>
                <button type="button" onClick={() => { setIsSignIn(false); setIsForgotPassword(false); }}>{t('lbl_sign_up') || 'Sign Up'}</button>
              </div>
            </form>
          )}
        </div>

        {/* === SIGN UP FORM (RIGHT HALF) === */}
        <div className="auth-form-container sign-up-container">
          {isVerifying ? (
            <form className="auth-form" onSubmit={handleVerifyOtp} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              <h1 className="welcome-gold">{t('lbl_verify_title') || 'Verify Account'}</h1>
              <span className="auth-subtitle">{t('lbl_verify_desc') || 'Enter the 6-digit code sent to your email'}</span>
              
              <div className="input-group">
                <input 
                  type="text" 
                  placeholder={t('plh_otp') || 'Enter Code'} 
                  value={otpToken} 
                  onChange={(e) => setOtpToken(e.target.value)} 
                  required 
                  maxLength={6}
                  style={{ textAlign: 'center', letterSpacing: '8px', fontSize: '1.5rem', fontWeight: 'bold' }}
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (t('lbl_processing') || 'VERIFYING...') : (t('btn_verify') || 'VERIFY & START')}
              </button>

              <button type="button" className="forgot-password" onClick={() => setIsVerifying(false)}>
                {t('lbl_back_home') || 'Cancel'}
              </button>

              {error && <p className="auth-error">{error}</p>}
            </form>
          ) : (
            <form className="auth-form scrollable-form" onSubmit={handleSignup} dir={language === 'ar' ? 'rtl' : 'ltr'}>
              <h1>{t('lbl_create_account') || 'Create Account'}</h1>

              <div className="social-container">
                <button type="button" className="social-btn" onClick={() => handleSocialLogin('google')}>
                  <img src="/assets/guides/Google.png" alt="Google" className="social-icon-img" />
                </button>
                <button type="button" className="social-btn" onClick={() => handleSocialLogin('apple')}>
                  <img src="/assets/guides/Apple.png" alt="Apple" className="social-icon-img" />
                </button>
              </div>

              <span className="auth-subtitle">{t('lbl_register_with_email') || 'Register with E-mail'}</span>

              <div className="scroll-inputs">
                <div className="input-group">
                  <input type="text" placeholder={t('plh_name') || 'Full Name'} value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="input-group">
                  <input type="email" placeholder={t('plh_email') || 'Enter E-mail'} value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="input-group">
                  <input type="password" placeholder={t('plh_pass') || 'Enter Password'} value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <div className="input-group">
                  <input type="password" placeholder={t('plh_confirm_pass') || 'Confirm Password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>
                <div className="input-group">
                  <select value={primaryLanguage} onChange={(e) => setPrimaryLanguage(e.target.value)} required>
                    <option value="" disabled>{t('ph_lang') || 'Select Native Language'}</option>
                    <option value="English">{t('lang_en') || 'English'}</option>
                    <option value="Arabic">{t('lang_ar') || 'Arabic'}</option>
                    <option value="French">{t('lang_fr') || 'French'}</option>
                    <option value="German">{t('lang_de') || 'German'}</option>
                    <option value="Spanish">{t('lang_es') || 'Spanish'}</option>
                    <option value="Italian">{t('lang_it') || 'Italian'}</option>
                    <option value="Russian">{t('lang_ru') || 'Russian'}</option>
                    <option value="Chinese">{t('lang_zh') || 'Chinese'}</option>
                  </select>
                </div>
                <div className="input-group">
                  <select value={country} onChange={(e) => setCountry(e.target.value)} required>
                    <option value="" disabled>{t('ph_country') || 'Select Country'}</option>
                    <option value="USA">{t('country_usa') || 'United States'}</option>
                    <option value="UK">{t('country_uk') || 'United Kingdom'}</option>
                    <option value="Canada">{t('country_canada') || 'Canada'}</option>
                    <option value="Germany">{t('country_germany') || 'Germany'}</option>
                    <option value="France">{t('country_france') || 'France'}</option>
                    <option value="Saudi Arabia">{t('country_ksa') || 'Saudi Arabia'}</option>
                    <option value="UAE">{t('country_uae') || 'United Arab Emirates'}</option>
                    <option value="Egypt">{t('country_egypt') || 'Egypt'}</option>
                    <option value="Other">{t('country_other') || 'Other'}</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (t('lbl_processing') || 'PROCESSING...') : (t('lbl_sign_up') || 'SIGN UP')}
              </button>

              {error && !isSignIn && <p className="auth-error">{error}</p>}

              {/* Mobile Switch (Hidden on Desktop) */}
              <div className="mobile-switch">
                <span>{t('lbl_already_acc') || 'Already have an account?'}</span>
                <button type="button" onClick={() => setIsSignIn(true)}>{t('lbl_sign_in') || 'Sign In'}</button>
              </div>
            </form>
          )}
        </div>

        {/* === OVERLAY PANELS (BLACK ANIMATED SPLIT) === */}
        {/* Force LTR on this absolute positioning overlay so Coordinate math does not break in Arabic RTL Mode */}
        <div className="auth-overlay-container" dir="ltr">
          <div className="auth-overlay">

            {/* OVERLAY LEFT: Shown when in Sign Up Mode (Switch to Sign In) */}
            <div className="auth-overlay-panel overlay-left">
              <h1 className="welcome-gold">{t('lbl_welcome_back') || 'Welcome Back'}</h1>
              <h2 className="sawah-logo-text">Kemeta</h2>
              <p>{t('lbl_welcome_desc') || 'To keep connected with us please log in with your personal info'}</p>
              <button
                className="ghost-btn"
                onClick={() => setIsSignIn(true)}
              >
                {t('lbl_sign_in') || 'SIGN IN'}
              </button>
            </div>

            {/* OVERLAY RIGHT: Shown when in Sign In Mode (Switch to Sign Up) */}
            <div className="auth-overlay-panel overlay-right">
              <h1 className="welcome-gold">{t('lbl_welcome_to') || 'Welcome To'}</h1>
              <h2 className="sawah-logo-text">Kemeta</h2>
              <p>{t('lbl_signup_enjoy') || 'Enter your personal details and start your journey with us'}</p>
              <button
                className="ghost-btn"
                onClick={() => setIsSignIn(false)}
              >
                {t('lbl_sign_up') || 'SIGN UP'}
              </button>
            </div>

          </div>
        </div>

      </div>

      <style jsx>{`
        @font-face {
          font-family: 'Hertical Sans Texture';
          src: url('/fonts/Hertical_sans_texture.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }

        :global(.back-link-integrated) {
          position: fixed;
          top: 30px;
          z-index: 100000;
          color: var(--color-gold-primary);
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          font-weight: 500;
          letter-spacing: 0.5px;
          transition: all 0.3s ease;
          padding: 8px 12px;
          border-radius: 8px;
        }
        
        :global(.back-link-integrated i) {
          font-size: 1.3rem;
          transition: transform 0.3s ease;
        }

        :global(.back-link-integrated:hover) {
          color: #fff;
          background: rgba(212, 175, 55, 0.1);
          transform: translateX(-5px);
        }

        :global(.back-link-integrated:hover i) {
          transform: translateX(-3px);
        }

        .auth-container {
          background-color: #1a1a1a;
          position: relative;
          overflow: hidden;
          width: 100vw;
          min-height: 100vh;
        }

        .auth-form-container {
          position: absolute;
          top: 0;
          height: 100vh;
          transition: all 0.6s ease-in-out;
          color: white;
        }

        .sign-in-container {
          left: 0;
          width: 50%;
          z-index: 2;
        }

        .sign-up-container {
          left: 0;
          width: 50%;
          opacity: 0;
          z-index: 1;
        }

        .auth-container.sign-up-mode .sign-in-container {
          transform: translateX(100%);
          opacity: 0;
          z-index: 1;
        }

        .auth-container.sign-up-mode .sign-up-container {
          transform: translateX(100%);
          opacity: 1;
          z-index: 5;
          animation: show 0.6s;
        }

        @keyframes show {
          0%, 49.99% {
            opacity: 0;
            z-index: 1;
          }
          50%, 100% {
            opacity: 1;
            z-index: 5;
          }
        }

        .auth-form {
          background-color: #1a1a1a;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 15%;
          height: 100%;
          text-align: center;
        }

        .scrollable-form {
          justify-content: center;
        }

        .scrollable-form h1 {
          margin-bottom: 20px;
          margin-top: 10px;
        }

        .scroll-inputs {
          display: flex;
          flex-direction: column;
          width: 100%;
          max-height: 45vh;
          overflow-y: auto;
          gap: 15px;
          padding-right: 5px;
          margin-bottom: 20px;
        }

        .global-loader {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(5px);
          z-index: 20000;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(212, 175, 55, 0.3);
          border-radius: 50%;
          border-top-color: var(--color-gold-primary);
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .scroll-inputs::-webkit-scrollbar {
          width: 6px;
        }
        .scroll-inputs::-webkit-scrollbar-thumb {
          background: rgba(212,175,55,0.4);
          border-radius: 10px;
        }

        .auth-form h1 {
          font-weight: 700;
          font-size: 2.5rem;
          margin-bottom: 20px;
          color: #fff;
        }

        .social-container {
          margin: 15px 0;
          display: flex;
          gap: 20px;
        }

        .social-btn {
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 12px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          margin: 0;
          width: 60px;
          height: 60px;
          background: transparent;
          cursor: pointer;
          transition: all 0.3s;
        }

        .social-icon-img {
          width: 25px;
          height: auto;
          object-fit: contain;
        }

        .social-btn:hover {
          border-color: var(--color-gold-primary);
          background: rgba(212,175,55,0.05);
        }

        .auth-subtitle {
          font-size: 15px;
          margin: 20px 0;
          color: #ccc;
        }

        .input-group {
          width: 100%;
          margin-bottom: 15px;
        }

        .input-group input, .input-group select {
          background-color: #111;
          border: 1px solid rgba(255,255,255,0.2);
          padding: 15px 20px;
          border-radius: 12px;
          width: 100%;
          color: #fff;
          font-size: 15px;
          outline: none;
          transition: all 0.3s;
        }

        .input-group select {
          appearance: none;
          cursor: pointer;
        }

        .input-group input:focus, .input-group select:focus {
          border-color: var(--color-gold-primary);
          box-shadow: 0 0 15px rgba(212, 175, 55, 0.2);
          background: #151515;
        }

        .forgot-password {
          background: none;
          border: none;
          color: #ccc;
          font-size: 14px;
          text-decoration: underline;
          margin: 15px 0 25px;
          align-self: center;
          cursor: pointer;
          font-family: inherit;
        }
        
        .forgot-password:hover {
          color: var(--color-gold-primary);
        }

        .auth-submit-btn {
          border-radius: 12px;
          border: 1px solid var(--color-gold-primary);
          background-color: transparent;
          color: var(--color-gold-primary);
          font-size: 15px;
          font-weight: bold;
          padding: 15px 50px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: transform 80ms ease-in, background-color 0.3s, color 0.3s;
          cursor: pointer;
          width: auto;
        }

        .auth-submit-btn:hover {
          background-color: var(--color-gold-primary);
          color: #000;
        }

        .auth-submit-btn:active {
          transform: scale(0.95);
        }

        .auth-error {
          color: #ff6b6b;
          font-size: 13px;
          margin-top: 15px;
          text-align: center;
          font-weight: 600;
        }

        .mobile-switch {
          display: none;
        }

        /* === OVERLAY STYLING === */
        .auth-overlay-container {
          position: absolute;
          top: 0;
          left: 50%;
          width: 50%;
          height: 100vh;
          overflow: hidden;
          transition: transform 0.6s ease-in-out;
          z-index: 100;
        }

        .auth-container.sign-up-mode .auth-overlay-container {
          transform: translateX(-100%);
        }

        .auth-overlay {
          background: #000;
          color: #fff;
          position: relative;
          left: -100%;
          height: 100%;
          width: 200%;
          transform: translateX(0);
          transition: transform 0.6s ease-in-out;
        }

        /* Essential border configuration for the black section */
        .auth-container.sign-up-mode .auth-overlay {
          transform: translateX(50%);
        }

        .auth-overlay-panel {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 40px;
          text-align: center;
          top: 0;
          height: 100%;
          width: 50%;
          transform: translateX(0);
          transition: transform 0.6s ease-in-out;
        }

        .overlay-left {
          transform: translateX(-20%);
          border-right: 2px solid transparent;
          box-shadow: 10px 0 30px rgba(0,0,0,0.5);
          transition: transform 0.6s ease-in-out, border-color 0s 0s;
        }

        .auth-container.sign-up-mode .overlay-left {
          transform: translateX(0);
          border-right: 2px solid var(--color-gold-primary);
          transition: transform 0.6s ease-in-out, border-color 0s 0.6s;
        }

        .overlay-right {
          right: 0;
          transform: translateX(0);
          border-left: 2px solid var(--color-gold-primary);
          box-shadow: -10px 0 30px rgba(0,0,0,0.5);
          transition: transform 0.6s ease-in-out, border-color 0s 0.6s;
        }

        .auth-container.sign-up-mode .overlay-right {
          transform: translateX(20%);
          border-left: 2px solid transparent;
          transition: transform 0.6s ease-in-out, border-color 0s 0s;
        }

        .welcome-gold {
          color: var(--color-gold-primary);
          font-size: clamp(1.8rem, 4vw, 3rem);
          font-weight: 400;
          margin-bottom: 0px;
        }

        .sawah-logo-text {
          font-family: 'Hertical Sans Texture', sans-serif;
          font-size: clamp(2.5rem, 6vw, 4.5rem);
          color: var(--color-gold-primary);
          letter-spacing: 2px;
          margin-bottom: 15px;
          font-weight: normal;
        }

        .auth-overlay-panel p {
          font-size: clamp(0.9rem, 1.5vw, 1.1rem);
          font-weight: 300;
          line-height: 20px;
          letter-spacing: 0.5px;
          margin: 10px 0 30px;
          color: #e0e0e0;
        }

        .ghost-btn {
          border-radius: 12px;
          border: 1px solid var(--color-gold-primary);
          background-color: transparent;
          color: var(--color-gold-primary);
          font-size: 15px;
          font-weight: bold;
          padding: 15px 50px;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: transform 80ms ease-in, background-color 0.3s, color 0.3s;
          cursor: pointer;
        }

        .ghost-btn:hover {
          background-color: var(--color-gold-primary);
          color: #000;
        }

        .ghost-btn:active {
          transform: scale(0.95);
        }

        /* Mobile Adjustments */
        @media (max-width: 768px) {
          :global(.back-link-integrated) {
            top: 20px;
            background: rgba(0,0,0,0.4);
            backdrop-filter: blur(5px);
            border: 1px solid rgba(212, 175, 55, 0.1);
          }

          .auth-container {
            height: auto;
            min-height: 100vh;
            overflow-y: auto;
          }

          .auth-form-container {
            position: relative;
            height: auto;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
          }

          .auth-form {
            width: 100%;
            padding: 80px 8% 50px 8%;
          }

          .scroll-inputs {
            max-height: none;
            overflow: visible;
            padding-right: 0; /* Ensures flawless centering on mobile */
          }

          .sign-in-container, .sign-up-container {
            width: 100vw;
          }

          .auth-overlay-container {
            display: none !important;
          }
          
          .auth-container.sign-up-mode .sign-in-container {
            display: none;
          }
          
          .auth-container.sign-up-mode .sign-up-container {
            display: flex;
            opacity: 1;
            transform: none;
          }
          
          .auth-container:not(.sign-up-mode) .sign-up-container {
            display: none;
          }

          .auth-container:not(.sign-up-mode) .sign-in-container {
            display: flex;
            opacity: 1;
            transform: none;
          }

          .mobile-switch {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid rgba(255,255,255,0.1);
            width: 100%;
          }

          .mobile-switch span {
            color: #ccc;
            font-size: 0.95rem;
          }

          .mobile-switch button {
            background: none;
            border: none;
            color: var(--color-gold-primary);
            font-weight: bold;
            font-size: 1rem;
            cursor: pointer;
            padding: 0;
            text-decoration: underline;
          }
        }
      `}</style>
    </>
  )
}
