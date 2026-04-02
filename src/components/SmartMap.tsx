'use client'

import { useState, useEffect, Suspense } from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'

// Dynamically import BaseMap to avoid SSR errors with Leaflet
const BaseMap = dynamic(() => import('@/components/features/map/BaseMap'), { 
  ssr: false,
  loading: () => <div className="glass flex items-center justify-center w-full h-full text-primary">Loading Map...</div>
})

interface Place {
  id: string
  name: string
  category: string
  lat: number
  lng: number
  address: string
}

export function SmartMapContent() {
  const searchParams = useSearchParams()
  const pLat = searchParams.get('lat')
  const pLng = searchParams.get('lng')
  const pTitle = searchParams.get('title')

  const [center, setCenter] = useState({ 
    lat: pLat ? parseFloat(pLat) : 30.0444, 
    lng: pLng ? parseFloat(pLng) : 31.2357 
  }) // Cairo default or params
  const [places, setPlaces] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [radius, setRadius] = useState(3)
  const [category, setCategory] = useState('restaurants')

  const fetchPlaces = async (lat: number, lng: number, r: number) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/places/nearby?lat=${lat}&lng=${lng}&radius=${r}`)
      const data = await res.json()
      if (data.status === 'success') {
        // Flatten the results based on selected category or show all?
        // For now, let's just show all for the simplicity or implement a filter
        const allPlaces: Place[] = []
        Object.values(data.results).forEach((list: any) => {
          allPlaces.push(...list)
        })
        setPlaces(allPlaces)
      }
    } catch (e) {
      console.error('Failed to fetch places:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // If we have destination params, prioritize them
    if (pLat && pLng) {
      const destCenter = { lat: parseFloat(pLat), lng: parseFloat(pLng) }
      setCenter(destCenter)
      fetchPlaces(destCenter.lat, destCenter.lng, radius)
      return; 
    }

    // Otherwise, try to get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const newCenter = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setCenter(newCenter)
        fetchPlaces(newCenter.lat, newCenter.lng, radius)
      }, () => {
        fetchPlaces(center.lat, center.lng, radius)
      })
    } else {
      fetchPlaces(center.lat, center.lng, radius)
    }
  }, [pLat, pLng])

  return (
    <div className="flex flex-col h-full w-full gap-4">
      {/* Controls */}
      <div className="glass p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs text-secondary mb-1">Search Radius: {radius}km</span>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={radius} 
              onChange={(e) => setRadius(parseInt(e.target.value))}
              onMouseUp={() => fetchPlaces(center.lat, center.lng, radius)}
              className="accent-primary w-32"
            />
          </div>
          <button 
            onClick={() => fetchPlaces(center.lat, center.lng, radius)}
            className="btn-gold py-2 px-4 text-xs"
            disabled={loading}
          >
            {loading ? <i className="fas fa-spinner fa-spin" /> : <i className="fas fa-sync" />} Refresh
          </button>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
          {['restaurants', 'hotels', 'hospitals', 'police'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
                category === cat ? 'bg-primary text-secondary' : 'bg-white/5 text-secondary hover:bg-white/10'
              }`}
            >
              <i className={`fas fa-${cat === 'restaurants' ? 'utensils' : cat === 'hotels' ? 'bed' : cat === 'hospitals' ? 'hospital' : 'shield-alt'} mr-1`} />
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-grow glass overflow-hidden min-h-[500px] relative">
        <BaseMap center={[center.lat, center.lng]} places={places.filter(p => category === 'all' || p.category === category)} />
        
        {/* Floating Indicator */}
        <div className="absolute top-4 right-4 z-[500] glass px-3 py-1 text-[10px] text-primary flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          {pTitle ? `Destination: ${pTitle}` : `${places.length} POIs Found`}
        </div>
      </div>
    </div>
  )
}

export default function SmartMap() {
  return (
    <Suspense fallback={<div className="glass flex items-center justify-center w-full h-[70vh] text-primary">Loading Map Interface...</div>}>
      <SmartMapContent />
    </Suspense>
  )
}
