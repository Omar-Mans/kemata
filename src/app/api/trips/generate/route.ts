import { NextRequest, NextResponse } from 'next/server'
import placesDb from '@/data/sawah_places.json'

export const runtime = 'edge'

const LANG_NAMES: Record<string, string> = {
  en: 'English', ar: 'Arabic', fr: 'French', de: 'German', es: 'Spanish', it: 'Italian',
}

// Haversine distance for Geolocation Sorting
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const { 
      days = 3, 
      cities = ['Cairo'], 
      nationality = 'Foreigner',
      adults = 1,
      students = 0,
      children = 0,
      budgetLevel = 'Standard', 
      interests = ['History'], 
      pace = 'Balanced', 
      accommodationLevel = 4,
      lang = 'en'
    } = payload

    const isArabic = lang === 'ar'
    const totalTravelers = adults + students + children;

    // ==========================================
    // Phase 2: Filtering Engine
    // ==========================================
    let filteredPlaces = placesDb.filter(place => cities.includes(place.city));

    // ==========================================
    // Phase 3: Interest Scoring (0-100)
    // ==========================================
    let scoredPlaces = filteredPlaces.map(place => {
      let score = 0;
      const adultPrice = nationality === 'Egyptian' ? place.price_eg_adult : place.price_fr_adult;

      if (interests.includes(place.category) || interests.includes('Culture')) {
         score += 50; 
      }
      if (['Cairo', 'Giza', 'Luxor', 'Aswan'].includes(place.city)) score += 20; // Historic weight
      if (budgetLevel === 'Economy' && adultPrice > (nationality === 'Egyptian' ? 50 : 500)) score -= 30; 
      return { ...place, score, adultPrice }
    }).sort((a, b) => b.score - a.score); // Priority Queue

    // ==========================================
    // Phase 4: Time-Boxed Scheduling 
    // ==========================================
    const maxHoursPerDay = pace === 'Relaxed' ? 4 : pace === 'Balanced' ? 6 : 8;
    
    let currentDayIndex = 1;
    const itinerary = [];
    let unassignedPlaces = [...scoredPlaces];

    // Allocate selected cities proportionally across available days
    while (currentDayIndex <= days) {
      // Pick the highest scored place to anchor the day's city
      if (unassignedPlaces.length === 0) break;
      
      const anchor = unassignedPlaces.shift()!;
      let dailyHours = anchor.estimated_duration_hrs;
      const dailyActivities = [];
      
      const getPriceBreakdown = (place: any) => {
        const adPrice = nationality === 'Egyptian' ? place.price_eg_adult : place.price_fr_adult;
        const stPrice = nationality === 'Egyptian' ? place.price_eg_student : place.price_fr_student;
        return {
          adultsCount: adults,
          adultPrice: adPrice,
          studentsCount: students,
          studentPrice: stPrice,
          total: (adults * adPrice) + (students * stPrice)
        };
      }

      const breakdown = getPriceBreakdown(anchor);

      // Standardize activity format
      dailyActivities.push({
        title: anchor.name,
        desc: isArabic ? `أنشطة ممتعة تتضمن زيارة المعالم التاريخية في ${anchor.district}` : `An immersive experience in ${anchor.district}`,
        price: breakdown.total,
        priceDetail: breakdown,
        city: anchor.city,
        lat: anchor.lat,
        lng: anchor.lng,
        category: anchor.category
      });

      // Fill the rest of the day with proximity-driven places from the SAME city
      for (let i = unassignedPlaces.length - 0; i >= 0; i--) {
        const candidate = unassignedPlaces[i];
        if (candidate && candidate.city === anchor.city && (dailyHours + candidate.estimated_duration_hrs <= maxHoursPerDay)) {
          dailyHours += candidate.estimated_duration_hrs;
          const candBreakdown = getPriceBreakdown(candidate);
          dailyActivities.push({
            title: candidate.name,
            desc: isArabic ? `جولة سياحية غنية بالثقافة` : `A rich cultural exploration`,
            price: candBreakdown.total,
            priceDetail: candBreakdown,
            city: candidate.city,
            lat: candidate.lat,
            lng: candidate.lng,
            category: candidate.category
          });
          unassignedPlaces.splice(i, 1); // Remove from pool
        }
      }

      // ==========================================
      // Phase 5: Route Optimizer (Geographic Sort)
      // ==========================================
      // Start sorted from the Anchor, pick closest next point
      const sortedActivities = [dailyActivities[0]];
      let remaining = dailyActivities.slice(1);
      
      while (remaining.length > 0) {
        let lastLoc = sortedActivities[sortedActivities.length - 1];
        remaining.sort((a, b) => getDistance(lastLoc.lat, lastLoc.lng, a.lat, a.lng) - getDistance(lastLoc.lat, lastLoc.lng, b.lat, b.lng));
        sortedActivities.push(remaining.shift()!);
      }

      itinerary.push({ 
        day_num: currentDayIndex, 
        title: isArabic ? `اليوم ${currentDayIndex}: استكشاف ${anchor.city}` : `Day ${currentDayIndex}: ${anchor.city} Discovery`, 
        activities: sortedActivities 
      });

      currentDayIndex++;
    }

    // Fill empty days if places ran out early (just mock rest days)
    while (currentDayIndex <= days) {
      itinerary.push({
        day_num: currentDayIndex,
        title: isArabic ? `اليوم ${currentDayIndex}: يوم حر للاسترخاء` : `Day ${currentDayIndex}: Free Relaxation Day`,
        activities: [{
          title: isArabic ? 'استرخاء وتسوق حر' : 'Local Shopping & Relaxation',
          desc: isArabic ? 'استمتع بوقتك في استكشاف الفندق أو النزول للتمشية الحرة.' : 'Enjoy walking around or relaxing at the hotel.',
          price: 0, city: cities[0] || 'Cairo', lat: 30, lng: 31
        }]
      });
      currentDayIndex++;
    }

    // ==========================================
    // Phase 6: Budget Calculator
    // ==========================================
    let actsTotal = 0;
    itinerary.forEach(day => day.activities.forEach(act => actsTotal += act.price));

    // Hotel Calc: (1000 EGP * 3 Stars, 2000 * 4 Stars, 4000 * 5 Stars)
    // Multiplied by number of rooms needed approximately
    const roomsNeeded = Math.ceil(totalTravelers / 2) || 1;
    const hotelDaily = accommodationLevel === 5 ? 4000 : accommodationLevel === 4 ? 2000 : 1000;
    const finalTotalBudget = actsTotal + (hotelDaily * roomsNeeded * days);

    const travelersLabel = `${totalTravelers} ${isArabic ? 'مسافرين' : 'Travelers'} (${nationality})`;

    const tripData = {
      trip_id: `sawah_ai_${Date.now()}`,
      title: isArabic ? `رحلة ${days} أيام إلى ${cities.join(' و ')}` : `${days}-Day Excursion to ${cities.join(' & ')}`,
      meta: { days, travelers: travelersLabel, budget: budgetLevel, pace, nationality, adults, students, children },
      days: itinerary,
      totalBudget: finalTotalBudget,
    };

    return NextResponse.json({ status: 'success', data: tripData });
    
  } catch (error: any) {
    console.error('Sawah Analytical Engine Error:', error);
    return NextResponse.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
