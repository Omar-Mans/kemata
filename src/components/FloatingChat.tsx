'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function FloatingChat() {
  const pathname = usePathname()

  // Hide the floating button on the Chat page and Map page
  if (pathname.includes('/dashboard/chat') || pathname.includes('/dashboard/map')) return null

  return (
    <Link 
      href="/dashboard/chat"
      className="mobile-floating-chat"
      style={{
        position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
        width: '60px', height: '60px', borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--color-gold-primary), var(--color-gold-hover))',
        color: 'var(--color-black-bg)', border: 'none', cursor: 'pointer',
        boxShadow: '0 4px 15px rgba(212,175,55,0.4)', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
        textDecoration: 'none'
      }}
    >
      <i className="fa-solid fa-comments"></i>
    </Link>
  )
}
