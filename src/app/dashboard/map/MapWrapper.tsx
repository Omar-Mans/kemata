'use client'

import dynamic from 'next/dynamic'

const SawahMap = dynamic(
  () => import('@/components/features/map/BaseMap'),
  { 
    ssr: false, 
    loading: () => (
      <div style={{ width: '100%', height: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', color: 'var(--color-gold-primary)' }}></i>
      </div>
    )
  }
)

export default function MapWrapper() {
  return <SawahMap />
}
