'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { usePathname } from 'next/navigation'

export default function Sidebar() {
  const { t, language } = useLanguage()
  const pathname = usePathname()
  const [activeTrip, setActiveTrip] = useState<any>(null)
  const [progress, setProgress] = useState(0)
  const [nextAct, setNextAct] = useState<any>(null)

  const loadTripData = () => {
    const storedTrip = localStorage.getItem('sawah_trip')
    const storedActs = localStorage.getItem('sawah_completed_activities')
    
    if (storedTrip) {
      const parsedTrip = JSON.parse(storedTrip)
      const parsedActs = storedActs ? JSON.parse(storedActs) : []
      
      let total = 0
      let nextFound: any = null
      
      if (parsedTrip.days) {
        parsedTrip.days.forEach((day: any) => {
          day.activities.forEach((act: any) => {
            total++
            if (!nextFound && !parsedActs.includes(act.title)) {
              nextFound = { title: act.title, day: day.day_num }
            }
          })
        })
      }
      setActiveTrip(parsedTrip)
      setNextAct(nextFound)
      setProgress(total > 0 ? Math.round((parsedActs.length / total) * 100) : 0)
    } else {
      setActiveTrip(null)
    }
  }

  useEffect(() => {
    loadTripData()
    // Listen for updates from other tabs (the Trip Result page)
    window.addEventListener('storage', loadTripData)
    return () => window.removeEventListener('storage', loadTripData)
  }, [])

  return (
    <>
      <aside className="dashboard-sidebar">
        <div className="sidebar-content" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <ul className="sidebar-menu" style={{ flex: 1 }}>
            <li>
              <Link href="/dashboard" className={`sidebar-link ${pathname === '/dashboard' ? 'active' : ''}`}>
                <i className="fa-solid fa-chart-pie"></i> <span className="hide-sidebar-text">{t('nav_dashboard')}</span>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/account" className={`sidebar-link ${pathname === '/dashboard/account' ? 'active' : ''}`}>
                <i className="fa-solid fa-user"></i> <span className="hide-sidebar-text">{t('nav_account')}</span>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/trips/new" className={`sidebar-link ${pathname === '/dashboard/trips/new' ? 'active' : ''}`}>
                <i className="fa-solid fa-wand-magic-sparkles"></i> <span className="hide-sidebar-text">{t('nav_trip')}</span>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/map" className={`sidebar-link ${pathname.includes('map') ? 'active' : ''}`}>
                <i className="fa-solid fa-map-location-dot"></i> <span className="hide-sidebar-text">{t('nav_map')}</span>
              </Link>
            </li>
            <li>
              <Link href="/dashboard/souvenirs" className={`sidebar-link ${pathname.includes('souvenir') ? 'active' : ''}`}>
                <i className="fa-solid fa-gift"></i> <span className="hide-sidebar-text">{t('nav_souvenirs')}</span>
              </Link>
            </li>
            <li>
              <Link 
                href={activeTrip ? `/dashboard/trips/${activeTrip.trip_id}` : '/dashboard/trips'} 
                className={`sidebar-link ${pathname.includes('/dashboard/trips/') || pathname === '/dashboard/trips' ? 'active' : ''}`}
              >
                <i className="fa-solid fa-route" style={{ color: activeTrip ? 'var(--color-gold-primary)' : 'var(--text-secondary)' }}></i> 
                <span className="hide-sidebar-text">{language === 'ar' ? 'رحلتي' : 'My Journey'}</span>
              </Link>
            </li>
            <li>
              <Link 
                href="/dashboard/chat" 
                className={`sidebar-link ${pathname === '/dashboard/chat' ? 'active' : ''}`} 
              >
                <i className="fa-solid fa-robot"></i> <span className="hide-sidebar-text">AI Chatbot</span>
              </Link>
            </li>
          </ul>
        </div>
      </aside>
    </>
  )
}
