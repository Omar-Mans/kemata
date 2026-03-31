'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'

interface PriceDetail {
  adultsCount: number
  adultPrice: number
  studentsCount: number
  studentPrice: number
  total: number
}

interface Activity {
  title: string
  desc: string
  price: number
  priceDetail?: PriceDetail
  lat: number
  lng: number
  link?: string
  city?: string
  category?: string
}

interface Day { day_num: number; title: string; activities: Activity[] }
interface TripData {
  trip_id: string;
  title: string;
  meta: {
    days: number;
    nationality: string;
    adults: number;
    students: number;
    children: number;
    budget: string;
    pace: string;
  };
  days: Day[];
  totalBudget: number;
}

const EXCHANGE_API_KEY = 'bf9ff838ba56f08cc7f89c9e';

const CURRENCY_LABELS: Record<string, Record<string, string>> = {
  ar: {
    EGP: 'جنيه مصري',
    USD: 'دولار أمريكي',
    EUR: 'يورو',
    GBP: 'جنيه إسترليني',
    SAR: 'ريال سعودي'
  },
  en: {
    EGP: 'EGP',
    USD: 'USD',
    EUR: 'EUR',
    GBP: 'GBP',
    SAR: 'SAR'
  }
};

export default function TripViewer({ id, isDashboard = false }: { id: string, isDashboard?: boolean }) {
  const { language } = useLanguage()
  const [trip, setTrip] = useState<TripData | null>(null)
  const [completedActs, setCompletedActs] = useState<string[]>([])
  const [expandedActs, setExpandedActs] = useState<string[]>([])
  
  // Currency State
  const [currency, setCurrency] = useState('EGP')
  const [rates, setRates] = useState<Record<string, number>>({ EGP: 1 })

  useEffect(() => {
    const stored = localStorage.getItem('sawah_trip')
    if (stored) {
      setTrip(JSON.parse(stored))
    }
    const completed = localStorage.getItem('sawah_completed_activities')
    if (completed) {
      setCompletedActs(JSON.parse(completed))
    }
    fetchRates();
  }, [id])

  const fetchRates = async () => {
    try {
      const res = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_API_KEY}/latest/EGP`);
      if (!res.ok) throw new Error(`Currency API ${res.status}`);
      const data = await res.json();
      if (data.result === 'success') {
        setRates(data.conversion_rates);
      }
    } catch (err) {
      console.warn("Currency Conversion Warning: Real-time rates unavailable. Using static EGP fallback.", err);
    }
  };

  const convert = (val: number) => {
    const rate = rates[currency] || 1;
    const locale = language === 'ar' ? 'ar-EG' : 'en-US';
    return (val * rate).toLocaleString(locale, { maximumFractionDigits: 2 });
  };

  const toggleActivity = (title: string) => {
    setCompletedActs(prev => {
      const newState = prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title];
      localStorage.setItem('sawah_completed_activities', JSON.stringify(newState));
      return newState;
    })
  }

  const toggleExpand = (title: string) => {
    setExpandedActs(prev => prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]);
  }

  const getDisplayPriceDetail = (act: Activity) => {
    if (act.priceDetail) return act.priceDetail;
    if (!trip) return null;

    const adults = Number(trip.meta.adults) || 1;
    const students = Number(trip.meta.students) || 0;
    
    const adultPrice = act.price / (adults + students * 0.5);
    const studentPrice = adultPrice * 0.5;

    return {
      adultsCount: adults,
      adultPrice: Math.round(adultPrice),
      studentsCount: students,
      studentPrice: Math.round(studentPrice),
      total: act.price
    };
  }

  if (!trip) {
    return (
      <div style={{ width: '100%', height: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: 'var(--color-gold-primary)' }}></i>
      </div>
    )
  }

  const isAr = language === 'ar';

  return (
    <div style={{ paddingBottom: '100px', width: '100%' }}>
      <style jsx>{`
        .glass-card {
           background: #000;
           border: 1px solid var(--color-gold-primary);
           border-radius: 20px;
           box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
        .text-gold-gradient {
           background: linear-gradient(135deg, #d4af37, #f3e5ab);
           -webkit-background-clip: text;
           -webkit-text-fill-color: transparent;
        }
        .currency-select {
           background: #000 !important;
           border: 2px solid var(--color-gold-primary) !important;
           color: var(--color-gold-primary) !important;
           padding: 10px 15px;
           border-radius: 12px;
           font-weight: 800;
           cursor: pointer;
           outline: none;
           appearance: none;
           text-align: center;
        }
        .currency-select option {
           background: #000;
           color: var(--color-gold-primary);
        }
      `}</style>

      {/* HEADER SECTION */}
      <header style={{ 
        background: isDashboard ? 'transparent' : 'rgba(26,26,26,0.95)', 
        padding: isDashboard ? '0 0 40px 0' : '20px 40px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px',
        borderBottom: isDashboard ? '2px solid rgba(212,175,55,0.1)' : '1px solid var(--color-gold-hover)',
        marginBottom: isDashboard ? '40px' : '0',
        flexDirection: 'row'
      }}>
        <div dir={isAr ? 'rtl' : 'ltr'} style={{ textAlign: isAr ? 'right' : 'left' }}>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '5px', flexDirection: isAr ? 'row' : 'row' }}>
            <h1 style={{ margin: 0, fontSize: isDashboard ? '2.5rem' : '1.8rem', fontWeight: 900 }} className="text-gold-gradient">{trip.title}</h1>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', gap: '15px' }}>
             <span><i className="fa-solid fa-plane-arrival"></i> {trip.meta.nationality}</span>
             <span><i className="fa-solid fa-users"></i> {trip.meta.adults} {isAr ? 'كبار' : 'Adults'} / {trip.meta.students} {isAr ? 'طلاب' : 'Students'}</span>
             <span style={{ color: 'var(--color-gold-hover)' }}><i className="fa-solid fa-gauge-high"></i> {isAr ? 'رتم' : 'Pace'}: {trip.meta.pace}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '30px', alignItems: 'center', flexDirection: 'row' }}>
           <div style={{ textAlign: isAr ? 'left' : 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700, letterSpacing: '1px' }}>{isAr ? 'التكلفة التقديرية' : 'ESTIMATED TOTAL'}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-gold-primary)' }}>
                {convert(trip.totalBudget)} <span style={{ fontSize: '1rem' }}>{currency}</span>
              </div>
           </div>
           
           <div style={{ position: 'relative' }}>
             <select 
               value={currency} 
               onChange={(e) => setCurrency(e.target.value)}
               className="currency-select"
             >
               {Object.entries(CURRENCY_LABELS[language] || CURRENCY_LABELS.en).map(([code, label]) => (
                 <option key={code} value={code}>{label}</option>
               ))}
             </select>
           </div>
        </div>
      </header>

      {/* TRIP CONTENT */}
      <div style={{ maxWidth: '1100px', margin: isDashboard ? '0' : '40px auto', padding: isDashboard ? '0' : '0 20px' }} dir={isAr ? 'rtl' : 'ltr'}>
         {trip.days.map((day) => (
           <div key={day.day_num} style={{ marginBottom: '60px' }}>
              <div style={{ 
                display: 'flex', alignItems: 'center', gap: '25px', marginBottom: '35px',
                paddingBottom: '15px', borderBottom: '1px solid rgba(212,175,55,0.1)'
              }}>
                <div style={{ 
                  background: 'var(--color-gold-primary)', color: '#000', width: '65px', height: '65px', 
                  borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.8rem', fontWeight: 950, boxShadow: '0 8px 20px rgba(212,175,55,0.25)'
                }}>
                  {day.day_num}
                </div>
                <div style={{ textAlign: isAr ? 'right' : 'left' }}>
                  <h2 style={{ margin: 0, fontSize: '2rem', color: '#fff', fontWeight: 800 }}>{day.title}</h2>
                  <span style={{ color: 'var(--color-gold-hover)', fontSize: '0.95rem', fontWeight: 700 }}>{day.activities.length} {isAr ? 'وجهات سياحية' : 'Destinations'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                {day.activities.map((act, aIdx) => {
                  const isDone = completedActs.includes(act.title);
                  const isExpanded = expandedActs.includes(act.title);
                  const priceDetail = getDisplayPriceDetail(act);
                  return (
                    <div key={aIdx} className="glass-card" style={{ 
                      padding: '30px', border: isDone ? '1px solid #48bb78' : '1px solid var(--color-gold-primary)',
                      opacity: isDone ? 0.6 : 1, transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                    }}>
                       <div style={{ display: 'flex', gap: '25px' }}>
                          <div 
                             onClick={() => toggleActivity(act.title)}
                             style={{ 
                               width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', flexShrink: 0,
                               border: '2px solid', borderColor: isDone ? '#48bb78' : 'rgba(212,175,55,0.3)',
                               background: isDone ? '#48bb78' : 'transparent',
                               display: 'flex', alignItems: 'center', justifyContent: 'center',
                               boxShadow: isDone ? '0 0 15px rgba(72,187,120,0.5)' : 'none'
                             }}
                          >
                            {isDone && <i className="fa-solid fa-check" style={{ color: '#000', fontSize: '1.1rem' }}></i>}
                          </div>

                          <div style={{ flex: 1 }}>
                             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px', gap: '20px', flexDirection: 'row' }}>
                                <div style={{ textAlign: isAr ? 'right' : 'left' }}>
                                   <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, textDecoration: isDone ? 'line-through' : 'none', color: '#fff' }}>{act.title}</h3>
                                   <div style={{ display: 'flex', gap: '15px', color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '8px' }}>
                                      <span><i className="fa-solid fa-location-dot"></i> {act.city}</span>
                                      <span><i className="fa-solid fa-map-pin"></i> {act.category || (isAr ? 'معلم سياحي' : 'Sightseeing')}</span>
                                   </div>
                                </div>

                                <div onClick={() => toggleExpand(act.title)} style={{ 
                                  cursor: 'pointer', textAlign: 'center', background: '#000', 
                                  padding: '12px 20px', borderRadius: '15px', border: '1.5px solid var(--color-gold-primary)',
                                  minWidth: '130px', boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                                }}>
                                   <div style={{ color: 'var(--color-gold-primary)', fontWeight: 900, fontSize: '1.1rem' }}>
                                      {convert(act.price)} <span style={{ fontSize: '0.8rem' }}>{currency}</span>
                                   </div>
                                   <div style={{ fontSize: '0.7rem', opacity: 0.9, letterSpacing: '0.5px', color: 'var(--color-gold-hover)', fontWeight: 700, marginTop: '2px' }}>
                                     {isAr ? 'التفاصيل' : 'DETAILS'} <i className={`fa-solid fa-chevron-${isExpanded?'up':'down'} ${isAr?'mr-1':'ml-1'}`}></i>
                                   </div>
                                </div>
                             </div>

                             <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '30px', textAlign: isAr ? 'right' : 'left' }}>{act.desc}</p>

                             {isExpanded && priceDetail ? (
                                <div style={{ 
                                  background: 'rgba(212,175,55,0.05)', padding: '25px', borderRadius: '18px', 
                                  border: '1px dashed var(--color-gold-primary)', marginBottom: '30px',
                                  animation: 'fadeInUp 0.3s ease-out'
                                }}>
                                   <h4 style={{ margin: '0 0 15px 0', fontSize: '0.9rem', color: 'var(--color-gold-primary)', fontWeight: 900 }}>{isAr ? 'تفصيل التكلفة' : 'COST ANALYSIS'}</h4>
                                   <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '1rem' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                         <span>{priceDetail.adultsCount} {isAr ? 'كبار' : 'Adults'}</span>
                                         <span style={{ fontWeight: 700 }}>{convert(priceDetail.adultPrice * priceDetail.adultsCount)} {currency}</span>
                                      </div>
                                      {priceDetail.studentsCount > 0 && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                           <span>{priceDetail.studentsCount} {isAr ? 'طلاب' : 'Students'}</span>
                                           <span style={{ fontWeight: 700 }}>{convert(priceDetail.studentPrice * priceDetail.studentsCount)} {currency}</span>
                                        </div>
                                      )}
                                      <div style={{ borderTop: '1px solid rgba(212,175,55,0.2)', paddingTop: '12px', marginTop: '5px', display: 'flex', justifyContent: 'space-between', fontWeight: 900 }}>
                                         <span>{isAr ? 'إجمالي النشاط' : 'Activity Total'}</span>
                                         <span style={{ color: 'var(--color-gold-primary)', fontSize: '1.2rem' }}>{convert(priceDetail.total)} {currency}</span>
                                      </div>
                                   </div>
                                </div>
                             ) : null}

                             <div style={{ display: 'flex', gap: '20px', flexDirection: isAr ? 'row-reverse' : 'row' }}>
                                <Link 
                                  href={`/dashboard/map?lat=${act.lat}&lng=${act.lng}&title=${encodeURIComponent(act.title)}`}
                                  className="btn btn-primary" 
                                  style={{ padding: '12px 30px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem', textDecoration: 'none', fontWeight: 800, background: 'var(--color-gold-primary)', color: '#000' }}
                                >
                                   <i className="fa-solid fa-location-arrow"></i> {isAr ? 'ابدأ الملاحة' : 'NAVIGATE'}
                                </Link>
                                {act.link && (
                                  <a href={act.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-gold-hover)', textDecoration: 'none', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                                     {isAr ? 'تعرف أكثر' : 'LEARN MORE'} <i className="fa-solid fa-circle-info"></i>
                                  </a>
                                )}
                             </div>
                          </div>
                       </div>
                    </div>
                  );
                })}
              </div>
           </div>
         ))}
      </div>
      <style jsx global>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
