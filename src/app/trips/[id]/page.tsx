'use client'

import { use } from 'react'
import TripViewer from '@/components/TripViewer'

export default function TripResultPage(props: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = use(props.params)
  const id = params.id

  return (
    <main style={{ minHeight: '100vh', background: 'var(--color-black-bg)', color: 'var(--text-main)' }}>
      <TripViewer id={id} />
    </main>
  )
}
