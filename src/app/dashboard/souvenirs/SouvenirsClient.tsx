'use client'

import { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

interface Souvenir {
  id: string | number
  name: string
  nameAr: string
  category: string
  price: number
  description: string
  descriptionAr: string
  icon: string
}

const CATEGORIES = ['All', 'Arts', 'Jewelry', 'Spices', 'Handicrafts']

// Realistic Mock Data for Egyptian Souvenirs
const MOCK_SOUVENIRS: Souvenir[] = [
  { 
    id: 1, name: 'Hand-painted Papyrus', nameAr: 'بردي مرسوم يدوياً', category: 'Arts', price: 550, 
    description: 'Authentic Egyptian papyrus featuring ancient Pharaonic scenes, crafted by local artisans in Luxor.',
    descriptionAr: 'ورق بردي مصري أصيل يعرض مشاهد فرعونية قديمة، مصنوع بأيدي حرفيين محليين في الأقصر.',
    icon: 'fa-scroll' 
  },
  { 
    id: 2, name: 'Silver Cartouche Pendant', nameAr: 'قلادة خرطوشة فضية', category: 'Jewelry', price: 1200, 
    description: 'A personalized sterling silver cartouche pendant with your name inscribed in hieroglyphics.',
    descriptionAr: 'قلادة خرطوشة من الفضة الإسترليني مخصصة باسمك محفوراً بالهيروغليفية.',
    icon: 'fa-gem' 
  },
  { 
    id: 3, name: 'Premium Saffron & Spices', nameAr: 'زعفران وبهارات فاخرة', category: 'Spices', price: 350, 
    description: 'A rich collection of premium spices sourced directly from the bustling markets of Aswan.',
    descriptionAr: 'تشكيلة غنية من البهارات الفاخرة المجلوبة مباشرة من أسواق أسوان النابضة بالحياة.',
    icon: 'fa-mortar-pestle' 
  },
  { 
    id: 4, name: 'Alabaster Pyramid Statue', nameAr: 'تمثال هرم من الألباستر', category: 'Handicrafts', price: 850, 
    description: 'Hand-carved alabaster stone replica of the Great Pyramids, glowing warmly when lit from inside.',
    descriptionAr: 'مجسم محفور يدوياً من حجر الألباستر للأهرامات العظيمة، يضيء بوهج دافئ من الداخل.',
    icon: 'fa-monument' 
  },
  { 
    id: 5, name: 'Nubian Handwoven Basket', nameAr: 'سلة نوبية منسوجة يدوياً', category: 'Handicrafts', price: 300, 
    description: 'Vibrant and colorful handmade baskets carrying the heritage of Nubian craftsmanship.',
    descriptionAr: 'سلال ملونة نابضة بالحياة مصنوعة يدوياً تحمل تراث الحرف اليدوية النوبية.',
    icon: 'fa-basket-shopping' 
  },
  { 
    id: 6, name: 'Gold-Plated Scarab Beetle', nameAr: 'جعران مطلي بالذهب', category: 'Jewelry', price: 2500, 
    description: 'An elegant scarab beetle amulet, symbolizing rebirth and protection in Ancient Egypt.',
    descriptionAr: 'تميمة جعران أنيقة ترمز إلى البعث والحماية في مصر القديمة.',
    icon: 'fa-bug' 
  }
]

export default function SouvenirsClient({ items = [] }: { items: any[] }) {
  const { language } = useLanguage()
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [requestedId, setRequestedId] = useState<string | number | null>(null)

  // Use DB items if they exist and match the schema, else fallback to MOCK
  const displayItems: Souvenir[] = items.length > 0 ? items : MOCK_SOUVENIRS

  const filteredItems = displayItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory
    const searchLower = searchQuery.toLowerCase()
    const matchesSearch = item.name.toLowerCase().includes(searchLower) || (item.nameAr && item.nameAr.includes(searchLower))
    return matchesCategory && matchesSearch
  })

  const handleRequest = (id: string | number) => {
    setRequestedId(id)
    setTimeout(() => setRequestedId(null), 3000)
  }

  return (
    <div className="souvenirs-container animate-fade-in" style={{ paddingBottom: '50px' }}>
      
      {/* Prototype Warning Banner */}
      <div style={{
        background: 'rgba(212, 175, 55, 0.1)', border: '1px solid var(--color-gold-primary)',
        color: 'var(--text-main)', padding: '15px 20px', borderRadius: '12px', 
        marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px',
        boxShadow: '0 4px 15px rgba(212,175,55,0.05)'
      }}>
        <i className="fa-solid fa-circle-info" style={{ color: 'var(--color-gold-primary)', fontSize: '20px' }}></i>
        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 }}>
          {language === 'ar' 
            ? 'هذه الصفحة نموذج تجريبي (تصميم) فقط حالياً. سيتم تفعيل خاصية الشراء وربطها بالأسواق في التحديث القادم!'
            : 'This page is currently a prototype preview. Full purchasing integration will be available in the next update!'}
        </p>
      </div>

      {/* Header Section */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px',
        background: 'var(--color-black-card)', border: '1px solid var(--glass-border)',
        padding: '30px', borderRadius: '24px', boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 10px 0', color: 'var(--text-main)' }}>
              {language === 'ar' ? 'سوق' : 'The'} <span style={{ 
                background: 'linear-gradient(135deg, var(--color-gold-primary), #b8860b)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
              }}>
                {language === 'ar' ? 'الهدايا التذكارية' : 'Marketplace'}
              </span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', margin: 0, maxWidth: '600px' }}>
              {language === 'ar' 
                ? 'كنوز مصرية أصيلة يتم توصيلها من الورش التراثية مباشرة إلى باب منزلك، بأسعار عادلة وبدون فصال.'
                : 'Authentic Egyptian treasures delivered directly from heritage workshops to your doorstep, haggle-free.'}
            </p>
          </div>

          <div style={{ position: 'relative', width: '300px', maxWidth: '100%' }}>
            <i className="fa-solid fa-magnifying-glass" style={{ 
              position: 'absolute', top: '50%', transform: 'translateY(-50%)', 
              [language === 'ar' ? 'right' : 'left']: '15px', color: 'var(--color-gold-primary)' 
            }}></i>
            <input 
              type="text" 
              placeholder={language === 'ar' ? 'ابحث عن هدية...' : 'Search souvenirs...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)',
                padding: '12px 20px', paddingInlineStart: '45px', borderRadius: '50px',
                color: 'var(--text-main)', fontSize: '1rem', outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Categories Bar */}
        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }} className="hide-scroll">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat
            return (
              <button 
                key={cat} onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '8px 20px', borderRadius: '50px', cursor: 'pointer', whiteSpace: 'nowrap',
                  background: isActive ? 'var(--color-gold-primary)' : 'rgba(255,255,255,0.05)',
                  color: isActive ? 'var(--color-black-bg)' : 'var(--text-main)',
                  border: isActive ? 'none' : '1px solid var(--glass-border)',
                  fontWeight: isActive ? 700 : 500, transition: 'all 0.3s ease'
                }}
              >
                {/* Basic translation for categories */}
                {language === 'ar' ? (
                  cat === 'All' ? 'الكل' :
                  cat === 'Arts' ? 'فنون' :
                  cat === 'Jewelry' ? 'مجوهرات' :
                  cat === 'Spices' ? 'بهارات' :
                  cat === 'Handicrafts' ? 'حرف يدوية' : cat
                ) : cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Grid */}
      <div style={{ 
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px'
      }}>
        {filteredItems.map(item => (
          <div key={item.id} className="sawah-souvenir-card" style={{
            background: 'var(--color-black-card)', border: '1px solid var(--glass-border)',
            borderRadius: '20px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)', transition: 'transform 0.3s ease, box-shadow 0.3s ease'
          }}>
            {/* Image Placeholder */}
            <div style={{
              height: '200px', background: 'radial-gradient(circle at center, rgba(212,175,55,0.15) 0%, rgba(10,10,26,1) 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
              borderBottom: '1px solid var(--glass-border)'
            }}>
              <i className={`fa-solid ${item.icon}`} style={{ fontSize: '70px', color: 'rgba(255,255,255,0.1)' }}></i>
              <div style={{
                position: 'absolute', top: '15px', [language === 'ar' ? 'left' : 'right']: '15px',
                background: 'rgba(10,10,26,0.8)', backdropFilter: 'blur(5px)', border: '1px solid var(--color-gold-primary)',
                color: 'var(--color-gold-primary)', padding: '4px 12px', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700
              }}>
                {language === 'ar' ? (
                  item.category === 'Arts' ? 'فنون' :
                  item.category === 'Jewelry' ? 'مجوهرات' :
                  item.category === 'Spices' ? 'بهارات' :
                  item.category === 'Handicrafts' ? 'حرف يدوية' : item.category
                ) : item.category}
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px', gap: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 700, lineHeight: 1.3 }}>
                  {language === 'ar' ? item.nameAr : item.name}
                </h3>
                <span style={{ 
                  color: 'var(--color-gold-primary)', fontWeight: 800, fontSize: '1.2rem', whiteSpace: 'nowrap'
                }}>
                  {item.price} {language === 'ar' ? 'ج.م' : 'EGP'}
                </span>
              </div>
              
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '25px', flexGrow: 1 }}>
                {language === 'ar' ? item.descriptionAr : item.description}
              </p>

              {/* Action Button */}
              <button 
                onClick={() => handleRequest(item.id)}
                className="btn-gold" 
                style={{ 
                  width: '100%', padding: '12px', borderRadius: '12px', fontSize: '1rem',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px',
                  background: requestedId === item.id ? '#48bb78' : undefined,
                  color: requestedId === item.id ? '#fff' : undefined,
                  pointerEvents: requestedId === item.id ? 'none' : 'auto',
                }}
              >
                {requestedId === item.id ? (
                  <>
                    <i className="fa-solid fa-check"></i> {language === 'ar' ? 'تمت الإضافة للسلة!' : 'Added to Cart!'}
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-cart-plus"></i> {language === 'ar' ? 'إضافة للسلة' : 'Add to Cart'}
                  </>
                )}
              </button>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div style={{
            gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px',
            color: 'var(--text-secondary)', background: 'var(--color-black-card)',
            borderRadius: '24px', border: '1px solid var(--glass-border)'
          }}>
            <i className="fa-solid fa-box-open" style={{ fontSize: '40px', marginBottom: '15px', opacity: 0.5 }}></i>
            <h3>{language === 'ar' ? 'لا توجد هدايا مطابقة.' : 'No souvenirs found.'}</h3>
            <p>{language === 'ar' ? 'جرب البحث بكلمة مختلفة.' : 'Try adjusting your search criteria.'}</p>
          </div>
        )}
      </div>
      
    </div>
  )
}
