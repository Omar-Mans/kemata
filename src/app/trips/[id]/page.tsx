'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface Activity {
  title: string
  desc: string
  price: number
  link?: string
  img?: string
  city?: string
  type?: string
}
interface Day { day_num: number; title: string; activities: Activity[] }
interface TripData { title: string; meta: Record<string, unknown>; days: Day[] }

export default function TripResultPage() {
  const params = useParams()
  const [trip, setTrip] = useState<TripData | null>(null)
  const [activeDay, setActiveDay] = useState(0)
  const [totalCost, setTotalCost] = useState(0)

  useEffect(() => {
    // Load from localStorage (set by TripModal after generation)
    const stored = localStorage.getItem('sawah_trip')
    if (stored) {
      const data = JSON.parse(stored) as TripData
      setTrip(data)
      const total = data.days.reduce((sum, day) =>
        sum + day.activities.reduce((s, a) => s + (a.price || 0), 0), 0)
      setTotalCost(total)
    }
  }, [params.id])

  if (!trip) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-hero)' }}>
        <div style={{ textAlign: 'center' }}>
          <i className="fas fa-map-marked-alt" style={{ fontSize: '48px', color: 'var(--primary)', marginBottom: '20px', display: 'block' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Trip not found</p>
          <Link href="/"><button className="btn-gold">Back to Home</button></Link>
        </div>
      </main>
    )
  }

  const days = trip.days || []
  const currentDayActivities = days[activeDay]?.activities || []

  return (
    <main style={{ minHeight: '100vh', background: 'var(--gradient-hero)', padding: '0' }}>
      {/* Header */}
      <div style={{
        background: 'rgba(10,10,26,0.9)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(200,169,110,0.15)', padding: '20px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Link href="/" style={{ color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
          <i className="fas fa-arrow-left" /> Back
        </Link>
        <h1 style={{ fontSize: '22px', fontWeight: 700 }} className="text-gold-gradient">{trip.title}</h1>
        <div style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: 600 }}>
          💰 ~{totalCost.toLocaleString()} EGP total
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px', display: 'grid', gridTemplateColumns: '280px 1fr', gap: '28px' }}>
        {/* Day Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            Itinerary
          </h3>
          {days.map((day, i) => (
            <button key={i} onClick={() => setActiveDay(i)}
              style={{
                padding: '14px 16px', borderRadius: '12px', border: '1px solid',
                borderColor: activeDay === i ? 'var(--primary)' : 'var(--border-glass)',
                background: activeDay === i ? 'rgba(200,169,110,0.12)' : 'rgba(255,255,255,0.03)',
                color: activeDay === i ? 'var(--primary)' : 'var(--text-primary)',
                cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', fontWeight: 600, fontSize: '14px',
              }}>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '2px', fontWeight: 400 }}>Day {day.day_num}</div>
              {day.title}
            </button>
          ))}
        </div>

        {/* Activities */}
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border-glass)' }}>
            {days[activeDay]?.title}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {currentDayActivities.map((activity, i) => (
              <div key={i} className="glass" style={{ padding: '24px', display: 'flex', gap: '20px', alignItems: 'flex-start',
                transition: 'all 0.3s', cursor: 'default' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-card)')}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '14px', flexShrink: 0,
                  background: 'rgba(200,169,110,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <i className="fas fa-map-pin" style={{ color: 'var(--primary)', fontSize: '20px' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 700 }}>{activity.title}</h4>
                    <span style={{
                      padding: '4px 12px', borderRadius: '50px',
                      background: activity.price === 0 ? 'rgba(72,187,120,0.15)' : 'rgba(200,169,110,0.1)',
                      color: activity.price === 0 ? '#48bb78' : 'var(--primary)',
                      fontSize: '12px', fontWeight: 700, whiteSpace: 'nowrap', marginLeft: '12px',
                    }}>
                      {activity.price === 0 ? 'Free' : `${activity.price.toLocaleString()} EGP`}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '8px' }}>{activity.desc}</p>
                  {activity.link && (
                    <a href={activity.link} target="_blank" rel="noopener noreferrer"
                      style={{ color: 'var(--primary)', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <i className="fas fa-external-link-alt" /> Learn More
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
