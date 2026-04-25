'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

type GenMode = 'SELECTION' | 'AI' | 'READY' | 'CUSTOM'

const READY_TRIPS = [
  {
    trip_id: `ready_${Date.now()}_1`,
    title: '7-Day Pharaoh\'s Path (Premium)',
    meta: { days: 7, budget: 'Luxury', pace: 'Moderate' },
    totalBudget: 14000,
    days: [
      { day_num: 1, title: 'Day 1: Arrival & Cairo Lights', activities: [{ title: 'Pyramids at Night', desc: 'Sound and light show.', price: 1200, city: 'Cairo' }] }
    ]
  },
  {
    trip_id: `ready_${Date.now()}_2`,
    title: '3-Day Red Sea Escape',
    meta: { days: 3, budget: 'Standard', pace: 'Relaxed' },
    totalBudget: 4500,
    days: [
      { day_num: 1, title: 'Day 1: Beach Relaxation', activities: [{ title: 'Giftun Island', desc: 'Snorkeling and relaxing.', price: 800, city: 'Hurghada' }] }
    ]
  }
]

const CUSTOM_ACTIVITIES_POOL = [
  { title: 'Pyramids of Giza & Sphinx', desc: 'The only remaining Wonder of the Ancient World.', price: 540, img: '/assets/pyramids.jpg', city: 'Cairo' },
  { title: 'Egyptian Museum (Tahrir)', desc: 'The historic museum of Egyptian antiquities.', price: 300, img: '', city: 'Cairo' },
  { title: 'Valley of the Kings', desc: 'Royal tombs of the New Kingdom.', price: 600, img: '', city: 'Luxor' },
  { title: 'Karnak Temple', desc: 'Massive ancient temple complex.', price: 450, img: '', city: 'Luxor' },
  { title: 'Philae Temple', desc: 'Beautiful island temple dedicated to Isis.', price: 400, img: '', city: 'Aswan' },
  { title: 'Ras Mohammed Snorkeling', desc: 'Pristine red sea diving spot.', price: 200, img: '', city: 'Sharm El-Sheikh' },
]

export default function TripGeneratorClient() {
  const { language } = useLanguage()
  const router = useRouter()
  
  const [mode, setMode] = useState<GenMode>('SELECTION')
  const [loading, setLoading] = useState(false)

  // AI Form Wizard State
  const [aiStep, setAiStep] = useState(1)
  const [aiData, setAiData] = useState({
    month: 'October',
    days: 5,
    cities: ['Cairo'] as string[],
    nationality: 'Foreigner',
    adults: 1,
    students: 0,
    children: 0,
    tripType: 'Cultural',
    budgetLevel: 'Standard',
    accommodationType: 'Hotel',
    accommodationLevel: 4,
    interests: [] as string[],
    pace: 'Balanced'
  })

  const handleNextStep = () => setAiStep(p => p + 1)
  const handlePrevStep = () => setAiStep(p => p - 1)
  
  const toggleCity = (city: string) => {
    setAiData(prev => ({
      ...prev,
      cities: prev.cities.includes(city) 
        ? prev.cities.filter(c => c !== city)
        : [...prev.cities, city]
    }))
  }

  const toggleInterest = (interest: string) => {
    setAiData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }))
  }

  // Custom Form State
  const [customDays, setCustomDays] = useState([{ day_num: 1, title: 'Day 1', activities: [] as any[] }])
  const [activeCustomDay, setActiveCustomDay] = useState(0)

  // Handlers
  const handleAIGenerate = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/trips/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...aiData, lang: language }),
      })
      const data = await res.json()
      if (data.status === 'success') {
        localStorage.setItem('sawah_trip', JSON.stringify(data.data))
        router.push(`/dashboard/trips/${data.data.trip_id}`)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectReadyTrip = (trip: any) => {
    localStorage.setItem('sawah_trip', JSON.stringify(trip))
    router.push(`/dashboard/trips/${trip.trip_id}`)
  }

  const handleSaveCustomTrip = () => {
    const tripData = {
      trip_id: `custom_${Date.now()}`,
      title: 'My Custom Egyptian Journey',
      meta: { days: customDays.length, budget: 'Custom', pace: 'Custom' },
      days: customDays,
      totalBudget: customDays.reduce((sum, day) => sum + day.activities.reduce((s, a) => s + a.price, 0), 0)
    }
    localStorage.setItem('sawah_trip', JSON.stringify(tripData))
    router.push(`/dashboard/trips/${tripData.trip_id}`)
  }

  const addCustomActivity = (activity: any) => {
    const newDays = [...customDays]
    newDays[activeCustomDay].activities.push(activity)
    setCustomDays(newDays)
  }

  const addNewCustomDay = () => {
    setCustomDays([...customDays, { day_num: customDays.length + 1, title: `Day ${customDays.length + 1}`, activities: [] }])
    setActiveCustomDay(customDays.length)
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '50px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
          {language === 'ar' ? 'مخطط الرحلات الذكي' : 'Trip Generator'}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '10px auto' }}>
          {language === 'ar' 
            ? 'خطط لرحلتك المثالية في مصر بالطريقة التي تناسبك.'
            : 'Plan your perfect Egyptian journey exactly the way you want it.'}
        </p>
      </div>

      {/* Content Areas */}
      {mode === 'SELECTION' ? (
        <div className="animate-slide-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
          {[
            { id: 'AI', icon: 'fa-wand-magic-sparkles', ar: 'السفر بالذكاء الاصطناعي', en: 'AI Trip Wizard', d_ar: 'دع الذكاء الاصطناعي يخطط رحلتك بالكامل بناءً على تفضيلاتك.', d_en: 'Let AI plan your entire journey based on your preferences.' },
            { id: 'READY', icon: 'fa-box-open', ar: 'رحلات جاهزة', en: 'Ready Packages', d_ar: 'اختر من باقات السفر المعدة مسبقاً والمختبرة من قبل خبراء.', d_en: 'Choose from pre-made travel packages curated by experts.' },
            { id: 'CUSTOM', icon: 'fa-hammer', ar: 'بناء رحلة مخصصة', en: 'Custom Builder', d_ar: 'صمم رحلتك بنفسك خطوة بخطوة واختر الأنشطة التي تفضلها.', d_en: 'Design your trip yourself step by step and choose your activities.' },
          ].map(m => (
            <div 
              key={m.id} 
              onClick={() => setMode(m.id as GenMode)} 
              className="sawah-souvenir-card" 
              style={{
                padding: '40px 30px', borderRadius: '24px', cursor: 'pointer',
                background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(212,175,55,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px',
                border: '1px solid var(--color-gold-primary)', color: 'var(--color-gold-primary)', fontSize: '2rem',
                transition: 'transform 0.3s'
              }} className="icon-container">
                <i className={`fa-solid ${m.icon}`}></i>
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '15px', color: 'var(--text-main)', fontWeight: 800 }}>
                {language === 'ar' ? m.ar : m.en}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.6' }}>
                {language === 'ar' ? m.d_ar : m.d_en}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mode-wrapper animate-slide-up" style={{ width: '100%' }}>
          
          {/* Back Button Row */}
          <div style={{ 
            display: 'flex', 
            justifyContent: language === 'ar' ? 'flex-end' : 'flex-start',
            marginBottom: '30px',
            padding: '0 20px'
          }}>
            <button 
              onClick={() => setMode('SELECTION')} 
              style={{
                background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', border: '1px solid var(--glass-border)',
                padding: '12px 24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '10px',
                cursor: 'pointer', transition: 'all 0.3s', fontWeight: 600
              }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            >
              <i className={`fa-solid fa-arrow-${language === 'ar' ? 'right' : 'left'}`}></i>
              {language === 'ar' ? 'رجوع للخيارات' : 'Back to Options'}
            </button>
          </div>

          <div 
            className={mode === 'AI' ? "" : "glass-card"} 
            style={{ 
              padding: mode === 'AI' ? '0 20px' : '40px', 
              borderRadius: '24px',
              background: mode === 'AI' ? 'transparent' : undefined,
              border: mode === 'AI' ? 'none' : undefined,
              boxShadow: mode === 'AI' ? 'none' : undefined
            }}
          >
            
        {/* ===================== AI MODE WIZARD ===================== */}
        {mode === 'AI' && (
          <div className="animate-slide-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
            
            {/* Stepper Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '15px' }}>
              {[1, 2, 3, 4, 5].map(stepNum => (
                <div key={stepNum} style={{ 
                  display: 'flex', alignItems: 'center', gap: '8px', 
                  color: aiStep >= stepNum ? 'var(--color-gold-primary)' : 'var(--text-secondary)',
                  opacity: aiStep >= stepNum ? 1 : 0.5,
                  fontWeight: aiStep === stepNum ? 800 : 500
                }}>
                  <div style={{ 
                    width: '30px', height: '30px', borderRadius: '50%', 
                    background: aiStep >= stepNum ? 'var(--color-gold-primary)' : 'transparent',
                    border: '2px solid', borderColor: aiStep >= stepNum ? 'var(--color-gold-primary)' : 'var(--text-secondary)',
                    color: aiStep >= stepNum ? '#000' : 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem'
                  }}>
                    {stepNum}
                  </div>
                  <span className="hide-mobile">
                    {stepNum === 1 && (language === 'ar' ? 'الإطار العـام' : 'General')}
                    {stepNum === 2 && (language === 'ar' ? 'الميزانيـــة' : 'Budget')}
                    {stepNum === 3 && (language === 'ar' ? 'الإقامـــــة' : 'Lodging')}
                    {stepNum === 4 && (language === 'ar' ? 'الإهتمامــات' : 'Interests')}
                    {stepNum === 5 && (language === 'ar' ? 'نمط الرحلـة' : 'Style')}
                  </span>
                </div>
              ))}
            </div>

            {/* Step 1: General */}
            {aiStep === 1 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <h3 style={{ fontSize: '1.4rem' }}>{language === 'ar' ? 'حدد مسار رحلتك الأساسي' : 'Outline Your Journey'}</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label>{language === 'ar' ? 'شهر السفر' : 'Travel Month'}</label>
                    <select value={aiData.month} onChange={e => setAiData({...aiData, month: e.target.value})} className="sawah-trip-select">
                      {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label>{language === 'ar' ? 'المدة (أيام)' : 'Duration (Days)'}</label>
                    <input type="number" min="1" max="21" value={aiData.days} onChange={e => setAiData({...aiData, days: Number(e.target.value)})} className="sawah-trip-input" />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label>{language === 'ar' ? 'المدن المراد زيارتها' : 'Cities to Visit'}</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {['Cairo', 'Giza', 'Alexandria', 'Luxor', 'Aswan', 'Hurghada', 'Sharm El-Sheikh'].map(city => (
                      <button key={city} onClick={() => toggleCity(city)} style={{
                        padding: '10px 20px', borderRadius: '50px', 
                        background: aiData.cities.includes(city) ? 'var(--color-gold-primary)' : 'rgba(255,255,255,0.05)',
                        color: aiData.cities.includes(city) ? '#000' : 'var(--text-main)',
                        border: '1px solid var(--glass-border)', cursor: 'pointer'
                      }}>{city}</button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label>{language === 'ar' ? 'الجنسية' : 'Nationality'}</label>
                    <select value={aiData.nationality} onChange={e => setAiData({...aiData, nationality: e.target.value})} className="sawah-trip-select">
                      <option value="Foreigner">{language === 'ar' ? 'أجنبي (سعر كامل)' : 'Foreigner (Std Pricing)'}</option>
                      <option value="Egyptian">{language === 'ar' ? 'مصري / عربي' : 'Egyptian'}</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label>{language === 'ar' ? 'طابع الرحلة' : 'Trip Focus'}</label>
                    <select value={aiData.tripType} onChange={e => setAiData({...aiData, tripType: e.target.value})} className="sawah-trip-select">
                      <option>Cultural</option><option>Relaxation</option><option>Adventure</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label>{language === 'ar' ? 'المسافرين (لحساب التذاكر بدقة)' : 'Travelers (For exact ticket pricing)'}</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <span style={{ fontSize: '0.85rem' }}>{language === 'ar' ? 'الكبار' : 'Adults'}</span>
                      <input type="number" min="1" max="50" value={aiData.adults} onChange={e => setAiData({...aiData, adults: Number(e.target.value)})} className="sawah-trip-input" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <span style={{ fontSize: '0.85rem' }}>{language === 'ar' ? 'طلبة الجامعة' : 'Students'}</span>
                      <input type="number" min="0" max="50" value={aiData.students} onChange={e => setAiData({...aiData, students: Number(e.target.value)})} className="sawah-trip-input" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <span style={{ fontSize: '0.85rem' }}>{language === 'ar' ? 'أطفال' : 'Children'}</span>
                      <input type="number" min="0" max="20" value={aiData.children} onChange={e => setAiData({...aiData, children: Number(e.target.value)})} className="sawah-trip-input" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Budget */}
            {aiStep === 2 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                 <h3 style={{ fontSize: '1.4rem' }}>{language === 'ar' ? 'الميزانية المفضلة' : 'Budget Preferences'}</h3>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label>{language === 'ar' ? 'مستوى النفقات' : 'Expenditure Level'}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                      {['Economy', 'Standard', 'Luxury'].map(lvl => (
                        <div key={lvl} onClick={() => setAiData({...aiData, budgetLevel: lvl})} style={{ 
                          padding: '20px', textAlign: 'center', borderRadius: '16px', cursor: 'pointer',
                          border: aiData.budgetLevel === lvl ? '2px solid var(--color-gold-primary)' : '1px solid var(--glass-border)',
                          background: aiData.budgetLevel === lvl ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.02)'
                        }}>
                          <i className={`fa-solid ${lvl==='Economy'?'fa-piggy-bank':lvl==='Standard'?'fa-wallet':'fa-sack-dollar'}`} style={{fontSize:'2rem', marginBottom:'10px', color: 'var(--color-gold-primary)'}}></i>
                          <h4 style={{margin:0}}>{lvl}</h4>
                        </div>
                      ))}
                    </div>
                 </div>
              </div>
            )}

            {/* Step 3: Accommodation */}
            {aiStep === 3 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                 <h3 style={{ fontSize: '1.4rem' }}>{language === 'ar' ? 'خيارات الإقامة' : 'Accommodation Setup'}</h3>
                 
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label>{language === 'ar' ? 'نوع الإقامة' : 'Lodging Type'}</label>
                      <select value={aiData.accommodationType} onChange={e => setAiData({...aiData, accommodationType: e.target.value})} className="sawah-trip-select">
                        <option>Hotel</option><option>Hostel</option><option>Airbnb / Villa</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <label>{language === 'ar' ? 'مستوى الفندق (نجوم)' : 'Hotel Rating (Stars)'}</label>
                      <select value={aiData.accommodationLevel} onChange={e => setAiData({...aiData, accommodationLevel: Number(e.target.value)})} className="sawah-trip-select">
                        <option value="3">3 Stars</option><option value="4">4 Stars</option><option value="5">5+ Stars</option>
                      </select>
                    </div>
                 </div>
              </div>
            )}

            {/* Step 4: Interests */}
            {aiStep === 4 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                 <h3 style={{ fontSize: '1.4rem' }}>{language === 'ar' ? 'الاهتمامات (اختر ما تشاء)' : 'Core Interests (Multi-select)'}</h3>
                 
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    {[
                      {id: 'History', icon: 'fa-monument'}, {id: 'Beaches', icon: 'fa-umbrella-beach'},
                      {id: 'Nature', icon: 'fa-leaf'}, {id: 'Entertainment', icon: 'fa-mask'},
                      {id: 'Shopping', icon: 'fa-bag-shopping'}, {id: 'Culture', icon: 'fa-palette'},
                      {id: 'Adventure', icon: 'fa-person-hiking'}, {id: 'Dining', icon: 'fa-utensils'}
                    ].map(int => (
                      <div key={int.id} onClick={() => toggleInterest(int.id)} style={{
                        padding: '15px 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px',
                        background: aiData.interests.includes(int.id) ? 'var(--color-gold-hover)' : 'rgba(255,255,255,0.05)',
                        color: aiData.interests.includes(int.id) ? '#000' : 'var(--text-main)',
                        border: '1px solid var(--glass-border)', transition: 'all 0.2s'
                      }}>
                        <i className={`fa-solid ${int.icon}`} style={{fontSize: '1.2rem', color: aiData.interests.includes(int.id) ? '#000' : 'var(--color-gold-primary)'}}></i>
                        <span style={{fontWeight: 600}}>{int.id}</span>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            {/* Step 5: Travel Pace */}
            {aiStep === 5 && (
              <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                 <h3 style={{ fontSize: '1.4rem' }}>{language === 'ar' ? 'جدول الرحلة' : 'Travel Pace'}</h3>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                      {['Relaxed', 'Balanced', 'Busy'].map(pace => (
                        <div key={pace} onClick={() => setAiData({...aiData, pace})} style={{ 
                          padding: '20px', textAlign: 'center', borderRadius: '16px', cursor: 'pointer',
                          border: aiData.pace === pace ? '2px solid var(--color-gold-primary)' : '1px solid var(--glass-border)',
                          background: aiData.pace === pace ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.02)'
                        }}>
                          <i className={`fa-solid ${pace==='Relaxed'?'fa-mug-hot':pace==='Balanced'?'fa-scale-balanced':'fa-bolt'}`} style={{fontSize:'2rem', marginBottom:'10px', color: 'var(--color-gold-primary)'}}></i>
                          <h4 style={{margin:0}}>{pace}</h4>
                          <span style={{fontSize:'0.8rem', color:'var(--text-secondary)'}}>
                            {pace==='Relaxed'?'1-2 acts/day':pace==='Balanced'?'3-4 acts/day':'5+ acts/day'}
                          </span>
                        </div>
                      ))}
                 </div>
              </div>
            )}

            {/* Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--glass-border)' }}>
              <button onClick={handlePrevStep} disabled={aiStep === 1 || loading} className="btn btn-secondary" style={{ visibility: aiStep === 1 ? 'hidden' : 'visible' }}>
                <i className="fa-solid fa-arrow-left"></i> {language === 'ar' ? 'السابق' : 'Back'}
              </button>
              
              {aiStep < 5 ? (
                <button onClick={handleNextStep} className="btn btn-primary" style={{ padding: '12px 30px' }}>
                  {language === 'ar' ? 'التالي' : 'Next'} <i className="fa-solid fa-arrow-right"></i>
                </button>
              ) : (
                <button onClick={handleAIGenerate} disabled={loading} className="btn btn-primary" style={{ padding: '12px 30px' }}>
                  {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : (language === 'ar' ? '✨ خطط الرحلة' : '✨ Generate My Itinerary')}
                </button>
              )}
            </div>

          </div>
        )}

        {/* ===================== READY MODE ===================== */}
        {mode === 'READY' && (
          <div className="animate-slide-up">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fa-solid fa-gem text-gold-gradient"></i> 
              {language === 'ar' ? 'باقات حصرية' : 'Exclusive Packages'}
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
              {READY_TRIPS.map(t => (
                <div key={t.trip_id} className="sawah-souvenir-card" style={{ padding: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '16px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                    <span style={{ fontSize: '0.8rem', background: 'var(--color-gold-primary)', color: '#000', padding: '4px 10px', borderRadius: '12px', fontWeight: 700 }}>{t.meta.days} Days</span>
                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', color: 'var(--text-main)', padding: '4px 10px', borderRadius: '12px', fontWeight: 700 }}>{t.meta.budget}</span>
                  </div>
                  <h4 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '10px' }}>{t.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', flexGrow: 1 }}>
                    {t.days[0].title} and much more. Curated perfectly for a fast-paced immersive experience.
                  </p>
                  <button onClick={() => handleSelectReadyTrip(t)} className="btn btn-primary" style={{ width: '100%', marginTop: 'auto' }}>
                    {language === 'ar' ? 'عرض التفاصيل' : 'View Itinerary'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================== CUSTOM MODE ===================== */}
        {mode === 'CUSTOM' && (
          <div className="animate-slide-up" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '40px' }}>
            
            {/* Left: Custom Days Sidebar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0 }}>{language === 'ar' ? 'أيام الرحلة' : 'Your Days'}</h3>
                <button onClick={addNewCustomDay} style={{ background: 'none', border: 'none', color: 'var(--color-gold-primary)', cursor: 'pointer', fontSize: '1.2rem' }}>
                  <i className="fa-solid fa-plus-circle"></i>
                </button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {customDays.map((d, i) => (
                  <button 
                    key={i} onClick={() => setActiveCustomDay(i)}
                    style={{
                      padding: '16px', borderRadius: '12px', textAlign: 'left', cursor: 'pointer',
                      background: activeCustomDay === i ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.03)',
                      border: '1px solid', borderColor: activeCustomDay === i ? 'var(--color-gold-primary)' : 'var(--glass-border)',
                      color: activeCustomDay === i ? 'var(--color-gold-primary)' : 'var(--text-main)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s'
                    }}
                  >
                    <span>{d.title}</span>
                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '8px', color: 'var(--text-main)' }}>
                      {d.activities.length} {language === 'ar' ? 'أنشطة' : 'Acts'}
                    </span>
                  </button>
                ))}
              </div>

              <button onClick={handleSaveCustomTrip} className="btn btn-primary" style={{ width: '100%', marginTop: '30px', padding: '16px' }}>
                <i className="fa-solid fa-save"></i> {language === 'ar' ? 'تنفيذ الرحلة' : 'Finalize Trip'}
              </button>
            </div>

            {/* Right: Activities Pool */}
            <div>
              <h3 style={{ marginBottom: '20px' }}>{language === 'ar' ? 'أضف نشاط إلى اليوم المختار' : 'Add Activity to Selected Day'}</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }} className="hide-scroll">
                {CUSTOM_ACTIVITIES_POOL.map((act, i) => (
                  <div key={i} style={{ 
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: 'rgba(255,255,255,0.05)', padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--glass-border)',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
                  }}>
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>{act.title}</h4>
                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span><i className="fa-solid fa-location-dot"></i> {act.city}</span>
                        <span><i className="fa-solid fa-money-bill"></i> {act.price} EGP</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => addCustomActivity(act)}
                      style={{ 
                        width: '40px', height: '40px', borderRadius: '50%', background: 'var(--color-gold-primary)',
                        color: 'var(--color-black-bg)', border: 'none', cursor: 'pointer', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', transition: 'transform 0.2s'
                      }}
                      onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                      onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <i className="fa-solid fa-plus"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

          </div>
        </div>
      )}
    </div>
  )
}
