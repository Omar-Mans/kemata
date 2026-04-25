'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const interests = ['History', 'Beach', 'Adventure', 'Business']
const budgets = ['Economy', 'Standard', 'Luxury']
const paces = ['Relaxed', 'Moderate', 'Busy']
const travelerTypes = ['Solo', 'Couple', 'Family', 'Group']

export default function TripModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [form, setForm] = useState({ days: 3, interest: 'History', travelers: 'Solo', budget: 'Standard', pace: 'Moderate' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function generateTrip() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/trips/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.status === 'success') {
        // Store trip data and navigate
        localStorage.setItem('sawah_trip', JSON.stringify(data.data))
        router.push(`/dashboard/trips/${data.data.trip_id}`)
        onClose()
      } else {
        setError(data.message || 'Failed to generate trip')
      }
    } catch {
      setError('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000, display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: '20px',
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="glass-strong animate-slide-up" style={{ width: '100%', maxWidth: '560px', padding: '36px', position: 'relative' }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: '20px', right: '20px',
          background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '20px',
        }}>
          <i className="fas fa-times" />
        </button>

        <h2 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
          ✨ Generate Your <span className="text-gold-gradient">Dream Trip</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '14px' }}>
          AI-powered itinerary tailored just for you
        </p>

        {/* Days */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--primary)' }}>
            🗓️ Duration: {form.days} {form.days === 1 ? 'day' : 'days'}
          </label>
          <input type="range" min={1} max={14} value={form.days}
            onChange={e => setForm(p => ({ ...p, days: +e.target.value }))}
            style={{ width: '100%', accentColor: 'var(--primary)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
            <span>1 day</span><span>14 days</span>
          </div>
        </div>

        {/* Interest */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--primary)' }}>🎯 Interest</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {interests.map(i => (
              <button key={i} onClick={() => setForm(p => ({ ...p, interest: i }))}
                style={{
                  padding: '8px 18px', borderRadius: '50px', border: '1px solid',
                  borderColor: form.interest === i ? 'var(--primary)' : 'var(--border-glass)',
                  background: form.interest === i ? 'rgba(200,169,110,0.15)' : 'transparent',
                  color: form.interest === i ? 'var(--primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
                }}>
                {i}
              </button>
            ))}
          </div>
        </div>

        {/* Budget */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--primary)' }}>💰 Budget</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {budgets.map(b => (
              <button key={b} onClick={() => setForm(p => ({ ...p, budget: b }))}
                style={{
                  flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid',
                  borderColor: form.budget === b ? 'var(--primary)' : 'var(--border-glass)',
                  background: form.budget === b ? 'rgba(200,169,110,0.15)' : 'transparent',
                  color: form.budget === b ? 'var(--primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
                }}>
                {b === 'Economy' ? '🎒' : b === 'Standard' ? '⭐' : '👑'} {b}
              </button>
            ))}
          </div>
        </div>

        {/* Pace & Travelers row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '28px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--primary)' }}>⚡ Pace</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {paces.map(p => (
                <button key={p} onClick={() => setForm(prev => ({ ...prev, pace: p }))}
                  style={{
                    padding: '8px 12px', borderRadius: '10px', border: '1px solid',
                    borderColor: form.pace === p ? 'var(--primary)' : 'var(--border-glass)',
                    background: form.pace === p ? 'rgba(200,169,110,0.15)' : 'transparent',
                    color: form.pace === p ? 'var(--primary)' : 'var(--text-secondary)',
                    cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s', textAlign: 'left',
                  }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, fontSize: '13px', color: 'var(--primary)' }}>👥 Travelers</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {travelerTypes.map(t => (
                <button key={t} onClick={() => setForm(prev => ({ ...prev, travelers: t }))}
                  style={{
                    padding: '8px 12px', borderRadius: '10px', border: '1px solid',
                    borderColor: form.travelers === t ? 'var(--primary)' : 'var(--border-glass)',
                    background: form.travelers === t ? 'rgba(200,169,110,0.15)' : 'transparent',
                    color: form.travelers === t ? 'var(--primary)' : 'var(--text-secondary)',
                    cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s', textAlign: 'left',
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(233,69,96,0.1)', color: '#e94560', fontSize: '13px', marginBottom: '16px' }}>
            <i className="fas fa-exclamation-circle" style={{ marginRight: '8px' }} />{error}
          </div>
        )}

        <button className="btn-gold" onClick={generateTrip} disabled={loading}
          style={{ width: '100%', padding: '16px', fontSize: '16px', opacity: loading ? 0.7 : 1 }}>
          {loading ? (
            <><i className="fas fa-spinner fa-spin" style={{ marginRight: '10px' }} />Generating your perfect trip...</>
          ) : (
            <><i className="fas fa-magic" style={{ marginRight: '10px' }} />Generate My Trip</>
          )}
        </button>
      </div>
    </div>
  )
}
