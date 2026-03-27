import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export const runtime = 'edge'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

const LANG_NAMES: Record<string, string> = {
  en: 'English', ar: 'Arabic', fr: 'French',
  de: 'German', es: 'Spanish', it: 'Italian',
  ru: 'Russian', zh: 'Chinese',
}

const ACTIVITIES_POOL: Record<string, Array<{title: string, desc: string, price: number, link: string, img: string, city: string}>> = {
  History: [
    { title: 'Pyramids of Giza & Sphinx', desc: 'The only remaining Wonder of the Ancient World.', price: 540, link: 'https://egymonuments.com/details/Pyramids', img: '/assets/pyramids.jpg', city: 'Cairo' },
    { title: 'Grand Egyptian Museum (GEM)', desc: 'Home to the complete Tutankhamun collection.', price: 1200, link: 'https://visit-gem.com/', img: '/assets/gem.jpg', city: 'Cairo' },
    { title: 'Citadel of Saladin', desc: 'Medieval Islamic fortification and Mosque of Muhammad Ali.', price: 450, link: '', img: '/assets/citadel.jpg', city: 'Cairo' },
    { title: 'Egyptian Museum (Tahrir)', desc: 'The historic museum of Egyptian antiquities.', price: 300, link: '', img: '/assets/museum_tahrir.jpg', city: 'Cairo' },
    { title: 'Valley of the Kings (Luxor)', desc: 'Royal tombs of the New Kingdom pharaohs.', price: 600, link: '', img: '/assets/luxor_valley.jpg', city: 'Luxor' },
  ],
  Beach: [
    { title: 'Ras Mohammed National Park', desc: 'World-class snorkeling and diving.', price: 150, link: '', img: '/assets/ras_mohammed.jpg', city: 'Sharm' },
    { title: 'Naama Bay Relaxation', desc: 'Sandy beaches and vibrant nightlife.', price: 0, link: '', img: '/assets/naama.jpg', city: 'Sharm' },
    { title: 'Giftun Island Excursion', desc: 'Boat trip to the pristine Orange Bay.', price: 800, link: '', img: '/assets/giftun.jpg', city: 'Hurghada' },
    { title: 'Dahab Blue Hole', desc: 'Legendary diving spot for adventure seekers.', price: 200, link: '', img: '/assets/blue_hole.jpg', city: 'Dahab' },
  ],
  Adventure: [
    { title: 'White Desert Safari', desc: 'Camping under the stars in alien landscapes.', price: 2500, link: '', img: '/assets/white_desert.jpg', city: 'Farafra' },
    { title: 'Siwa Oasis Trek', desc: 'Explore the Oracle Temple and salt lakes.', price: 1000, link: '', img: '/assets/siwa.jpg', city: 'Siwa' },
    { title: 'Nile Kayaking', desc: 'Paddle through the heart of Cairo.', price: 400, link: '', img: '/assets/kayak.jpg', city: 'Cairo' },
  ],
}

function generateMockTrip(days: number, interest: string, travelers: string, budget: string, pace: string) {
  const pool = ACTIVITIES_POOL[interest] || ACTIVITIES_POOL.History
  const generalPool = [
    { title: 'Khan el-Khalili Bazaar', desc: 'Shopping for authentic souvenirs and spices.', price: 0, city: 'Cairo' },
    { title: 'Al-Azhar Park Sunset', desc: 'Panoramic views of Islamic Cairo.', price: 50, city: 'Cairo' },
    { title: 'Felucca Ride at Sunset', desc: 'Traditional sailboat on the Nile.', price: 300, city: 'Cairo' },
  ]

  const itemsPerDay = pace === 'Relaxed' ? 1 : pace === 'Busy' ? 3 : 2
  const itinerary = []
  let poolIndex = 0

  for (let i = 1; i <= days; i++) {
    const activities = []
    const act = pool[poolIndex % pool.length]
    const adjustedAct = { ...act }

    if (budget === 'Luxury') { adjustedAct.desc += ' (Private Guide)'; adjustedAct.price *= 2 }
    if (budget === 'Economy') { adjustedAct.desc += ' (Group Ticket)'; adjustedAct.price = Math.round(adjustedAct.price * 0.8) }

    activities.push(adjustedAct)
    poolIndex++

    if (itemsPerDay >= 2) {
      const genAct = generalPool[(i - 1) % generalPool.length]
      activities.push(genAct)
    }
    if (itemsPerDay >= 3 && pool[(poolIndex) % pool.length]?.city === act.city) {
      activities.push(pool[poolIndex % pool.length])
      poolIndex++
    }

    itinerary.push({ day_num: i, title: `Day ${i}: ${act.city} Discovery`, activities })
  }

  const budgetVal = budget === 'Luxury' ? 5000 * days : budget === 'Standard' ? 2000 * days : 1000 * days

  return {
    trip_id: `trip_${Date.now()}`,
    title: `${days}-Day ${budget} ${interest} Trip in Egypt`,
    meta: { days, travelers, budget, pace },
    days: itinerary,
    totalBudget: budgetVal,
  }
}

export async function POST(request: NextRequest) {
  try {
    const { days = 3, interest = 'History', travelers = 'Solo', budget = 'Standard', pace = 'Moderate', lang = 'en' } = await request.json()
    const apiKey = process.env.GROQ_API_KEY
    const targetLang = LANG_NAMES[lang] || 'English'

    let tripData = null

    // Try Groq AI first
    if (apiKey) {
      try {
        const prompt = `Act as an expert Egypt travel planner. Create a highly detailed itinerary for a ${days}-day trip.
Traveler: ${travelers}. Budget: ${budget}. Interests: ${interest}. Pace: ${pace}.
Target Language: ${targetLang} (Translate ALL output to this language).

CRITICAL RULES:
1. GEOGRAPHIC FEASIBILITY: All activities in a single day MUST be in the same city or within 1 hour travel.
2. PRICES: Provide realistic estimated prices in EGP.

Output MUST be a valid JSON object ONLY with this structure:
{"title": "String","meta": {"days": ${days}, "travelers": "${travelers}", "budget": "${budget}", "pace": "${pace}"},"days": [{"day_num": 1,"title": "Day 1: Title","activities": [{"title": "Activity Name","desc": "Description","price": 0,"link": "optional","img": "/assets/pyramids.jpg"}]}]}
Return ONLY the JSON.`

        const res = await fetch(GROQ_API_URL, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.6,
            response_format: { type: 'json_object' },
          }),
        })

        if (res.ok) {
          const groqData = await res.json()
          const content = groqData?.choices?.[0]?.message?.content
          if (content) {
            const parsed = JSON.parse(content)
            if (parsed?.days) {
              tripData = { ...parsed, trip_id: `trip_${Date.now()}` }
            }
          }
        }
      } catch (e) {
        console.error('Groq error, using fallback:', e)
      }
    }

    // Fallback to mock generator
    if (!tripData) {
      tripData = generateMockTrip(days, interest, travelers, budget, pace)
    }

    // Save to Supabase
    try {
      const supabase = await createClient()
      const { data: { user } } = await supabase.auth.getUser()

      const { data: savedTrip } = await supabase.from('trips').insert({
        user_id: user?.id || null,
        title: tripData.title,
        destination: 'Egypt',
        start_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        end_date: new Date(Date.now() + days * 86400000).toISOString().split('T')[0],
        duration: days,
        budget: tripData.totalBudget || 0,
        status: 'planned',
        trip_data: tripData,
      }).select().single()

      if (savedTrip) {
        return NextResponse.json({ status: 'success', trip_id: savedTrip.id, data: tripData })
      }
    } catch (dbErr) {
      console.error('DB save error:', dbErr)
    }

    // Return data even if DB fails
    return NextResponse.json({ status: 'success', trip_id: tripData.trip_id, data: tripData })

  } catch (error) {
    console.error('Trip generator error:', error)
    return NextResponse.json({ status: 'error', message: 'Failed to generate trip' }, { status: 500 })
  }
}
