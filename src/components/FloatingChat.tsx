'use client'

import { useState } from 'react'
import ChatWidget from '@/components/ChatWidget'

export default function FloatingChat() {
  const [showChat, setShowChat] = useState(false)

  return (
    <>
      {!showChat && (
        <button 
          onClick={() => setShowChat(true)}
          style={{
            position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
            width: '60px', height: '60px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-gold-primary), var(--color-gold-hover))',
            color: 'var(--color-black-bg)', border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(212,175,55,0.4)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem'
          }}
        >
          <i className="fa-solid fa-comments"></i>
        </button>
      )}

      {showChat && <ChatWidget onClose={() => setShowChat(false)} />}
    </>
  )
}
