'use client'

import { useEffect, useState } from 'react'
import ChatWidget from '@/components/ChatWidget'

export default function ChatPageClient() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Small delay to trigger the animation after mount
    const timer = setTimeout(() => setMounted(true), 10)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(30px)',
        transition: 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <ChatWidget fullPage={true} />
    </div>
  )
}
