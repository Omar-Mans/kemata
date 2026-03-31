'use client'

import React, { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

export default function NoActiveTripPage() {
  const router = useRouter()
  const { language } = useLanguage()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('sawah_trip')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.trip_id) {
          router.push(`/dashboard/trips/${parsed.trip_id}`)
          return
        }
      } catch (e) {
        console.error("Malformed trip data", e)
      }
    }
    setChecking(false)
  }, [router])

  if (checking) {
    return (
      <div className="dashboard-layout">
        <Navbar isDashboard={true} />
        <Sidebar />
        <div className="dashboard-main flex items-center justify-center h-screen">
          <i className="fas fa-spinner fa-spin text-4xl" style={{ color: 'var(--color-gold-primary)' }}></i>
        </div>
      </div>
    )
  }

  const isAr = language === 'ar'

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main flex items-center justify-center p-4" style={{ paddingTop: '100px', minHeight: '80vh' }}>
         <div className="glass-card text-center" style={{ padding: '60px 20px', maxWidth: '600px', width: '100%', margin: '0 auto', border: '1px solid var(--color-gold-primary)', borderRadius: '24px' }} dir={isAr ? 'rtl' : 'ltr'}>
            <div style={{ width: '80px', height: '80px', background: 'rgba(212,175,55,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px auto', color: 'var(--color-gold-primary)', fontSize: '2rem' }}>
               <i className="fa-solid fa-map-marked-alt"></i>
            </div>
            <h1 className="text-gold-gradient" style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '15px' }}>
              {isAr ? 'لا توجد رحلة نشطة حالياً' : 'No Active Trip Found'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '35px' }}>
              {isAr 
                ? 'يبدو أنك لم تبدأ مغامرتك القادمة بعد! استخدم ذكاء Sawah الاصطناعي لإنشاء خطة رحلة مخصصة لك في ثوانٍ.' 
                : 'It looks like you haven\'t started your next adventure yet! Use Sawah AI to create a personalized trip plan in seconds.'}
            </p>
            <Link href="/dashboard/trips/new" className="btn btn-primary" style={{ padding: '15px 40px', borderRadius: '50px', fontSize: '1.1rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
               <i className="fa-solid fa-wand-magic-sparkles"></i> {isAr ? 'ابدأ التخطيط الآن' : 'Start Planning Now'}
            </Link>
         </div>
      </div>
      <FloatingChat />
    </div>
  )
}
