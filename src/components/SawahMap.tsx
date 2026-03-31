'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useSearchParams } from 'next/navigation'
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L, { icon } from 'leaflet'

// ===================== Icons =====================
const createCustomIcon = (iconName: string, color: string, bgColor: string) => {
  return L.divIcon({
    className: 'custom-gold-marker',
    html: `<div style="
      background: ${bgColor};
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 3px solid var(--color-black-bg);
      box-shadow: 0 4px 15px rgba(0,0,0,0.5);
      color: ${color}; font-size: 16px;
    "><i class="fa-solid ${iconName}"></i></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20]
  })
}

// User Location Glowing Dot
const userIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div style="
    width: 20px; height: 20px;
    background: #48bb78;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 0 15px 5px rgba(72,187,120,0.6);
    animation: pulse 2s infinite;
  "></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
})

// Add pulse animation to global CSS if not exists (for the user dot)
if (typeof document !== 'undefined' && !document.getElementById('map-animations')) {
  const style = document.createElement('style')
  style.id = 'map-animations'
  style.innerHTML = `
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(72,187,120, 0.7); }
      70% { box-shadow: 0 0 0 15px rgba(72,187,120, 0); }
      100% { box-shadow: 0 0 0 0 rgba(72,187,120, 0); }
    }
  `
  document.head.appendChild(style)
}


// ===================== Dummy Data =====================
const touristPlaces = [
  { id: 't1', name: 'Giza Pyramids', lat: 29.9792, lng: 31.1342, icon: 'fa-monument', desc: 'Ancient pyramid complex in Giza.' },
  { id: 't2', name: 'Luxor Temple', lat: 25.6989, lng: 32.6396, icon: 'fa-vihara', desc: 'Large Ancient Egyptian temple complex.' },
  { id: 't3', name: 'Aswan High Dam', lat: 23.9702, lng: 32.8756, icon: 'fa-water', desc: 'Modern engineering marvel.' },
  { id: 't4', name: 'Egyptian Museum', lat: 30.0478, lng: 31.2336, icon: 'fa-building-columns', desc: 'Home to extensive collection.' }
]

// Dummy data around Cairo/Giza for demonstration
const mapData = {
  hospitals: [
    { id: 'h1', name: 'Dar Al Fouad Hospital', lat: 30.0152, lng: 30.9737 },
    { id: 'h2', name: 'Kasr Al Ainy', lat: 30.0305, lng: 31.2263 },
    { id: 'h3', name: 'As-Salam International', lat: 29.9634, lng: 31.2581 }
  ],
  police: [
    { id: 'p1', name: 'Giza Police Station', lat: 30.0346, lng: 31.2155 },
    { id: 'p2', name: 'Zamalek Police Branch', lat: 30.0610, lng: 31.2215 }
  ],
  restaurants: [
    { id: 'r1', name: 'Abou El Sid (Zamalek)', lat: 30.0626, lng: 31.2213 },
    { id: 'r2', name: 'Andrea El Mariouteya', lat: 29.9984, lng: 31.1856 },
    { id: 'r3', name: 'Koshary Abou Tarek', lat: 30.0505, lng: 31.2373 }
  ],
  dangerousZones: [
    // Example zones marked as potentially dangerous (e.g., unpaved remote desert areas, heavy construction)
    { lat: 29.9500, lng: 31.1000, radius: 2500, desc: 'Heavy Construction & Traffic' },
    { lat: 30.0800, lng: 31.3000, radius: 4000, desc: 'Remote area, low municipal lighting' }
  ]
}

// ===================== Components =====================

// Component to handle the map view updates
function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 })
  }, [center, map, zoom])
  return null
}

function SawahMapContent() {
  const { t, language } = useLanguage()
  const searchParams = useSearchParams()
  const pLat = searchParams.get('lat')
  const pLng = searchParams.get('lng')
  const pTitle = searchParams.get('title')

  const mapRef = useRef<L.Map | null>(null)
  const [mounted, setMounted] = useState(false)
  
  // States
  const [isSatellite, setIsSatellite] = useState(false)
  const [activeFilter, setActiveFilter] = useState<'tourist' | 'hospitals' | 'police' | 'restaurants'>('tourist')
  const [showDanger, setShowDanger] = useState(false)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  
  // Search & Routing State
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchResult, setSearchResult] = useState<{lat: number, lng: number, name: string} | null>(null)
  const [routeTarget, setRouteTarget] = useState<[number, number] | null>(null)

  useEffect(() => {
    setMounted(true)
    
    // If we have destination from params, set it as search result immediately
    if (pLat && pLng) {
      setSearchResult({
        lat: parseFloat(pLat),
        lng: parseFloat(pLng),
        name: pTitle || (language === 'ar' ? 'الوجهة المرجوة' : 'Selected Destination')
      })
    }
  }, [pLat, pLng, pTitle, language])

  // Live Auto-complete search with Debounce
  useEffect(() => {
    const delaySearch = setTimeout(async () => {
      if (searchQuery.trim().length > 2) {
        setIsSearching(true)
        try {
          // Limit to Egypt using &countrycodes=eg
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=eg&limit=5`)
          const data = await res.json()
          setSuggestions(data || [])
        } catch (error) {
          console.error("Geocoding Error", error)
        }
        setIsSearching(false)
      } else {
        setSuggestions([])
      }
    }, 600) // 600ms delay to prevent API blocking

    return () => clearTimeout(delaySearch)
  }, [searchQuery])

  if (!mounted) return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-black-bg)' }}>
      <div style={{ color: 'var(--color-gold-primary)' }}><i className="fa-solid fa-compass fa-spin fa-2x"></i></div>
    </div>
  )

  const darkTiles = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
  const satelliteTiles = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"

  // Get Geolocation
  const locateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation([pos.coords.latitude, pos.coords.longitude])
        },
        () => alert('Please allow location access to use this feature.')
      )
    } else {
      alert('Geolocation is not supported by your browser.')
    }
  }

  // Draw Path Function
  const handleNavigate = (lat: number, lng: number) => {
    if (!userLocation) {
      alert("Please press 'Locate Me' first to get your starting point!")
      return
    }
    setRouteTarget([lat, lng])
  }

  // Handle Submit Search Manually
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0])
    }
  }

  // Select Suggestion
  const handleSelectSuggestion = (place: any) => {
    const targetLat = parseFloat(place.lat)
    const targetLng = parseFloat(place.lon)
    setSearchResult({ lat: targetLat, lng: targetLng, name: place.display_name })
    setSearchQuery(place.display_name.split(',')[0]) // Optional cleanup
    setSuggestions([])
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      
      {/* Mobile Back Button (Only visible on responsive screens) */}
      <div className="mobile-only-chat-back" style={{
        position: 'absolute', top: '20px', insetInlineStart: '10px', zIndex: 1000
      }}>
        <button onClick={() => window.location.href = '/dashboard'} style={{
          background: 'rgba(10, 10, 26, 0.85)', backdropFilter: 'blur(10px)',
          color: 'var(--text-main)', border: '1px solid rgba(212,175,55,0.3)',
          width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)', transition: '0.3s', fontSize: '14px'
        }}>
          <i className="fa-solid fa-arrow-left"></i>
        </button>
      </div>

      {/* Top Search Bar & Suggestions Container */}
      <div className="map-search-container" style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, width: '400px', maxWidth: '85%' }}>
        
        {/* Input Bar */}
        <form onSubmit={handleSearch} style={{
          display: 'flex', alignItems: 'center', width: '100%',
          background: 'rgba(10, 10, 26, 0.85)', backdropFilter: 'blur(10px)',
          padding: '6px 15px', borderRadius: suggestions.length > 0 ? '25px 25px 0 0' : '50px', 
          border: '1px solid rgba(212,175,55,0.3)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)', transition: '0.3s'
        }}>
          <i className="fa-solid fa-magnifying-glass" style={{ color: 'var(--color-gold-primary)', marginInlineEnd: '10px' }}></i>
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? "ابحث داخل مصر..." : "Search within Egypt..."} 
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', padding: '10px 0', fontSize: '15px' }}
          />
          {isSearching ? (
             <i className="fa-solid fa-circle-notch fa-spin text-gray-400"></i>
          ) : (
            <button type="submit" style={{ 
              background: 'var(--color-gold-primary)', color: '#000', border: 'none', borderRadius: '50%', 
              width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              flexShrink: 0, transition: '0.2s', boxShadow: '0 0 10px rgba(212,175,55,0.4)'
            }}>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          )}
        </form>

        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <div style={{
            background: 'rgba(10, 10, 26, 0.95)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(212,175,55,0.3)', borderTop: 'none',
            borderRadius: '0 0 25px 25px', overflow: 'hidden',
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
            maxHeight: '250px', overflowY: 'auto'
          }} className="chat-messages-scroll">
            {suggestions.map((place, idx) => (
              <div 
                key={place.place_id || idx} 
                onClick={() => handleSelectSuggestion(place)}
                style={{
                  padding: '12px 15px', borderBottom: idx !== suggestions.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  cursor: 'pointer', fontSize: '13px', color: 'var(--text-main)', transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(212,175,55,0.1)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <i className="fa-solid fa-location-dot" style={{ color: 'var(--color-gold-primary)', marginRight: '8px' }}></i>
                {place.display_name}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Left Vertical Filters */}
      <div style={{
        position: 'absolute', bottom: '40px', insetInlineStart: '20px', zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: '10px',
        background: 'rgba(10, 10, 26, 0.85)', backdropFilter: 'blur(10px)',
        padding: '10px 6px', borderRadius: '30px', border: '1px solid rgba(212,175,55,0.3)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
      }}>
        
        {/* Tourist Places */}
        <button onClick={() => setActiveFilter('tourist')} title="Tourist Places" style={{
          background: activeFilter === 'tourist' ? 'var(--color-gold-primary)' : 'transparent',
          color: activeFilter === 'tourist' ? '#000' : 'var(--text-main)',
          border: 'none', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', transition: '0.3s'
        }}><i className="fa-solid fa-monument"></i></button>

        {/* Hospitals */}
        <button onClick={() => setActiveFilter('hospitals')} title="Hospitals" style={{
          background: activeFilter === 'hospitals' ? '#e53e3e' : 'transparent',
          color: activeFilter === 'hospitals' ? '#fff' : 'var(--text-main)',
          border: 'none', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', transition: '0.3s'
        }}><i className="fa-solid fa-house-medical"></i></button>

        {/* Police */}
        <button onClick={() => setActiveFilter('police')} title="Police Stations" style={{
          background: activeFilter === 'police' ? '#3182ce' : 'transparent',
          color: activeFilter === 'police' ? '#fff' : 'var(--text-main)',
          border: 'none', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', transition: '0.3s'
        }}><i className="fa-solid fa-shield-halved"></i></button>

        {/* Restaurants */}
        <button onClick={() => setActiveFilter('restaurants')} title="Restaurants" style={{
          background: activeFilter === 'restaurants' ? '#dd6b20' : 'transparent',
          color: activeFilter === 'restaurants' ? '#fff' : 'var(--text-main)',
          border: 'none', width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', transition: '0.3s'
        }}><i className="fa-solid fa-utensils"></i></button>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.2)', margin: '4px 6px' }}></div>

        {/* Danger Zones */}
        <button onClick={() => setShowDanger(!showDanger)} title="Danger Zones" style={{
          background: showDanger ? 'rgba(229, 62, 62, 0.2)' : 'transparent',
          color: '#fc8181',
          border: showDanger ? '1px solid #e53e3e' : '1px solid transparent', 
          width: '44px', height: '44px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', transition: '0.3s'
        }}><i className="fa-solid fa-triangle-exclamation"></i></button>

      </div>

      {/* Right side controls (Satellite + Location) */}
      <div style={{
        position: 'absolute', bottom: '40px', insetInlineEnd: '20px', zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: '10px'
      }}>
        <div style={{
          background: 'rgba(10, 10, 26, 0.85)', backdropFilter: 'blur(10px)',
          padding: '6px', borderRadius: '12px', border: '1px solid rgba(212,175,55,0.3)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: '8px'
        }}>
          <button onClick={() => setIsSatellite(false)} style={{
            background: !isSatellite ? 'rgba(212,175,55,0.1)' : 'transparent',
            color: !isSatellite ? 'var(--color-gold-primary)' : 'var(--text-secondary)',
            border: !isSatellite ? '1px solid var(--color-gold-primary)' : '1px solid transparent',
            padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '18px', transition: 'all 0.3s ease'
          }} title="Dark Map"><i className="fa-solid fa-moon"></i></button>

          <button onClick={() => setIsSatellite(true)} style={{
            background: isSatellite ? 'rgba(212,175,55,0.1)' : 'transparent',
            color: isSatellite ? 'var(--color-gold-primary)' : 'var(--text-secondary)',
            border: isSatellite ? '1px solid var(--color-gold-primary)' : '1px solid transparent',
            padding: '8px', borderRadius: '8px', cursor: 'pointer', fontSize: '18px', transition: 'all 0.3s ease'
          }} title="Satellite View"><i className="fa-solid fa-satellite"></i></button>
        </div>

        <button onClick={locateUser} style={{
          background: 'var(--color-gold-primary)', color: '#000',
          border: 'none', padding: '12px', borderRadius: '50%',
          cursor: 'pointer', fontSize: '20px', boxShadow: '0 4px 15px rgba(212,175,55,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px'
        }} title="Locate Me">
          <i className="fa-solid fa-crosshairs"></i>
        </button>
      </div>

      <MapContainer 
        center={[30.0444, 31.2357]} // Centered on Cairo
        zoom={11} 
        style={{ height: '100%', width: '100%', background: 'var(--color-black-bg)' }}
        zoomControl={false} // Disable default zoom to override position later if needed
        attributionControl={false}
      >
        <TileLayer url={isSatellite ? satelliteTiles : darkTiles} maxZoom={19} />
        
        {/* Update center if user location changes */}
        {userLocation && <MapUpdater center={userLocation} zoom={13} />}
        
        {/* Update center to searched place */}
        {searchResult && <MapUpdater center={[searchResult.lat, searchResult.lng]} zoom={14} />}

        {/* User Location Marker */}
        {userLocation && (
          <Marker position={userLocation} icon={userIcon}>
             <Popup className="sawah-glass-popup">My Current Location</Popup>
          </Marker>
        )}

        {/* Search Result Marker */}
        {searchResult && (
          <Marker position={[searchResult.lat, searchResult.lng]} icon={createCustomIcon('fa-map-pin', '#fff', '#805ad5')}>
             <Popup className="sawah-glass-popup">
               <div style={{ textAlign: 'center' }}>
                 <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#b794f4', marginBottom: '8px' }}>Searched Place</div>
                 <div style={{ color: 'var(--text-main)', fontSize: '12px', marginBottom: '12px' }}>{searchResult.name}</div>
                 <button onClick={() => handleNavigate(searchResult.lat, searchResult.lng)} className="btn-gold" style={{ fontSize: '12px', padding: '6px 12px', width: '100%', borderRadius: '6px' }}>
                   <i className="fa-solid fa-route"></i> Navigate
                 </button>
               </div>
             </Popup>
          </Marker>
        )}

        {/* Routing Line */}
        {userLocation && routeTarget && (
          <Polyline 
            positions={[userLocation, routeTarget]} 
            color="var(--color-gold-primary)" 
            weight={4} 
            dashArray="10, 10" 
            opacity={0.8}
          />
        )}

        {/* Danger Zones (Red Circles) */}
        {showDanger && mapData.dangerousZones.map((zone, idx) => (
          <Circle 
            key={'danger_' + idx}
            center={[zone.lat, zone.lng]}
            radius={zone.radius}
            pathOptions={{ color: '#e53e3e', fillColor: '#e53e3e', fillOpacity: 0.3, weight: 2 }}
          >
            <Popup className="sawah-glass-popup">
              <strong style={{ color: '#fc8181' }}>Warning:</strong> {zone.desc}
            </Popup>
          </Circle>
        ))}

        {/* Markers for Tourist Places */}
        {activeFilter === 'tourist' && touristPlaces.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]} icon={createCustomIcon(place.icon, 'var(--color-black-bg)', 'linear-gradient(135deg, var(--color-gold-primary), #b8860b)')}>
            <Popup className="sawah-glass-popup">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--color-gold-primary)', marginBottom: '8px' }}>{place.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '12px' }}>{place.desc}</div>
                <button onClick={() => handleNavigate(place.lat, place.lng)} style={{
                  background: 'var(--color-gold-primary)', color: '#000', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', width: '100%'
                }}><i className="fa-solid fa-route"></i> Navigate Here</button>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Markers for Hospitals */}
        {activeFilter === 'hospitals' && mapData.hospitals.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]} icon={createCustomIcon('fa-house-medical', '#fff', '#e53e3e')}>
            <Popup className="sawah-glass-popup">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#fc8181', marginBottom: '8px' }}>{place.name}</div>
                <button onClick={() => handleNavigate(place.lat, place.lng)} className="btn-gold" style={{ fontSize: '12px', padding: '6px 12px', width: '100%', borderRadius: '6px' }}>
                  <i className="fa-solid fa-route"></i> Navigate
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Markers for Police */}
        {activeFilter === 'police' && mapData.police.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]} icon={createCustomIcon('fa-shield-halved', '#fff', '#3182ce')}>
            <Popup className="sawah-glass-popup">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#63b3ed', marginBottom: '8px' }}>{place.name}</div>
                <button onClick={() => handleNavigate(place.lat, place.lng)} className="btn-gold" style={{ fontSize: '12px', padding: '6px 12px', width: '100%', borderRadius: '6px' }}>
                  <i className="fa-solid fa-route"></i> Navigate
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Markers for Restaurants */}
        {activeFilter === 'restaurants' && mapData.restaurants.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]} icon={createCustomIcon('fa-utensils', '#fff', '#dd6b20')}>
            <Popup className="sawah-glass-popup">
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#f6ad55', marginBottom: '8px' }}>{place.name}</div>
                <button onClick={() => handleNavigate(place.lat, place.lng)} className="btn-gold" style={{ fontSize: '12px', padding: '6px 12px', width: '100%', borderRadius: '6px' }}>
                  <i className="fa-solid fa-route"></i> Navigate
                </button>
              </div>
            </Popup>
          </Marker>
        ))}

      </MapContainer>
    </div>
  )
}

export default function SawahMap() {
  return (
    <Suspense fallback={
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-black-bg)' }}>
        <div style={{ color: 'var(--color-gold-primary)' }}><i className="fa-solid fa-compass fa-spin fa-2x"></i></div>
      </div>
    }>
      <SawahMapContent />
    </Suspense>
  )
}
