'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'

// Fix for default marker icons in React Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

L.Marker.prototype.options.icon = DefaultIcon

interface Place {
  id: string
  name: string
  category: string
  lat: number
  lng: number
  address: string
}

function RecenterMap({ lat, lng }: { lat: number, lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng])
  }, [lat, lng, map])
  return null
}

export default function MapComponent({ lat, lng, places }: { lat: number, lng: number, places: Place[] }) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={13}
      style={{ height: '100%', width: '100%', borderRadius: '16px' }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecenterMap lat={lat} lng={lng} />
      
      {places.map((place) => (
        <Marker key={place.id} position={[place.lat, place.lng]}>
          <Popup>
            <div style={{ color: '#0a0a1a' }}>
              <strong style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>{place.name}</strong>
              <span style={{ fontSize: '12px', color: '#666' }}>{place.address}</span>
            </div>
          </Popup>
        </Marker>
      ))}
      
      {/* User Current Position Marker (Blue) */}
      <Marker position={[lat, lng]} icon={L.divIcon({
          className: 'custom-div-icon',
          html: "<div style='background-color: #3b82f6; width: 15px; height: 15px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);'></div>",
          iconSize: [15, 15],
          iconAnchor: [7, 7]
        })}>
        <Popup><span style={{ color: '#0a0a1a' }}>You are here</span></Popup>
      </Marker>
    </MapContainer>
  )
}
