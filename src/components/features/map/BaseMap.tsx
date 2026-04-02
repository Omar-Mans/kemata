'use client'

import { useEffect, useState, Suspense } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { touristPlaces, mapData } from '@/data/mockMapData'

// Fix generic leaflet icon 
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
if (typeof window !== 'undefined') {
  L.Marker.prototype.options.icon = DefaultIcon
}

// Helper component
export function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap()
  useEffect(() => { map.flyTo(center, zoom, { duration: 1.5 }) }, [center, map, zoom])
  return null
}

export function BaseMapContent({ 
  places = [], 
  center = [30.0444, 31.2357], 
  zoom = 11,
  children 
}: { 
  places?: any[], 
  center?: [number, number],
  zoom?: number,
  children?: React.ReactNode 
}) {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return (
     <div className="flex items-center justify-center w-full h-full bg-slate-900 rounded-xl min-h-[400px]">
       <i className="fa-solid fa-compass fa-spin fa-2x text-yellow-500"></i>
     </div>
  )

  const darkTiles = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"

  // Merge static mocked places with passed places if places is empty?
  // Let's rely strictly on the places prop to be generic, 
  // but if it's empty, use touristPlaces for fallback testing.
  const displayPlaces = places && places.length > 0 ? places : touristPlaces;

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden shadow-lg border border-yellow-500/20"> 
      <MapContainer 
        center={center} 
        zoom={zoom} 
        className="w-full h-full min-h-[500px] bg-slate-900 z-0" 
        zoomControl={false} 
        attributionControl={false}
      >
        <TileLayer url={darkTiles} maxZoom={19} />
        <MapUpdater center={center} zoom={zoom} />
        
        {/* Render markers */}
        {displayPlaces.map(place => (
          <Marker key={place.id} position={[place.lat, place.lng]}>
            <Popup className="sawah-glass-popup">
                <div className="font-bold text-yellow-500">{place.name}</div>
                {place.desc && <div className="text-xs text-gray-300 mt-1">{place.desc}</div>}
                {place.address && <div className="text-xs text-gray-300 mt-1">{place.address}</div>}
            </Popup>
          </Marker>
        ))}

        {/* User Current Position Marker (Blue) */}
        <Marker position={center} icon={L.divIcon({
            className: 'custom-div-icon',
            html: "<div style='background-color: #3b82f6; width: 15px; height: 15px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);'></div>",
            iconSize: [15, 15],
            iconAnchor: [7, 7]
          })}>
          <Popup><span style={{ color: '#0a0a1a' }}>You are here</span></Popup>
        </Marker>

        {children}
      </MapContainer>
    </div>
  )
}

export default function BaseMap(props: any) {
  return (
    <Suspense fallback={<div className="bg-slate-900 w-full h-full min-h-[400px] rounded-xl flex items-center justify-center"><i className="fa-solid fa-spinner fa-spin text-yellow-500"></i></div>}>
      <BaseMapContent {...props} />
    </Suspense>
  )
}
