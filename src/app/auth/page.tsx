'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

function AuthForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'login'
  const [tab, setTab] = useState<'login' | 'signup'>(initialTab)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({ email: '', password: '', name: '', country: '', primaryLanguage: 'English', confirmPassword: '' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')

    try {
      if (tab === 'signup' && form.password !== form.confirmPassword) {
        setError('Passwords do not match'); setLoading(false); return
      }
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/signup'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.status === 'success') {
        if (tab === 'login') {
          router.push('/dashboard')
        } else {
          setSuccess('Account created! Check your email to confirm and then sign in.')
          setTab('login')
        }
      } else {
        setError(data.message || 'Something went wrong')
      }
    } catch {
      setError('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--gradient-hero)', padding: '20px',
    }}>
      <div className="glass-strong animate-fade-in" style={{ width: '100%', maxWidth: '440px', padding: '40px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '4px', marginBottom: '8px' }}
            className="text-gold-gradient">SAWAH</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Discover Egypt Like Never Before</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', padding: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
          {(['login', 'signup'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '10px', border: 'none', borderRadius: '10px', cursor: 'pointer',
                background: tab === t ? 'var(--gradient-gold)' : 'transparent',
                color: tab === t ? '#0a0a1a' : 'var(--text-secondary)',
                fontWeight: 700, fontSize: '14px', transition: 'all 0.3s',
                textTransform: 'capitalize',
              }}>
              {t === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {tab === 'signup' && (
            <input className="input-glass" placeholder="Full Name" required value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          )}
          <input className="input-glass" type="email" placeholder="Email Address" required value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
          {tab === 'signup' && (
            <input className="input-glass" placeholder="Country" value={form.country}
              onChange={e => setForm(p => ({ ...p, country: e.target.value }))} />
          )}
          <input className="input-glass" type="password" placeholder="Password" required value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
          {tab === 'signup' && (
            <>
              <input className="input-glass" type="password" placeholder="Confirm Password" required value={form.confirmPassword}
                onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} />
              <select className="input-glass" value={form.primaryLanguage}
                onChange={e => setForm(p => ({ ...p, primaryLanguage: e.target.value }))}>
                {['English', 'Arabic', 'French', 'German', 'Spanish', 'Italian', 'Russian', 'Chinese'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </>
          )}

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(233,69,96,0.1)', color: '#e94560', fontSize: '13px' }}>
              <i className="fas fa-exclamation-circle" style={{ marginRight: '8px' }} />{error}
            </div>
          )}
          {success && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(72,187,120,0.1)', color: '#48bb78', fontSize: '13px' }}>
              <i className="fas fa-check-circle" style={{ marginRight: '8px' }} />{success}
            </div>
          )}

          <button type="submit" className="btn-gold" disabled={loading}
            style={{ padding: '14px', fontSize: '15px', opacity: loading ? 0.7 : 1, marginTop: '4px' }}>
            {loading ? <><i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />Please wait...</>
              : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <a href="/" style={{ color: 'var(--text-secondary)', fontSize: '13px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <i className="fas fa-arrow-left" /> Back to Home
          </a>
        </div>
      </div>
    </main>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-hero)', color: 'var(--primary)' }}>Loading...</div>}>
      <AuthForm />
    </Suspense>
  )
}
