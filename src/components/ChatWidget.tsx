'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function ChatWidget({ onClose, fullPage = false }: { onClose?: () => void, fullPage?: boolean }) {
  const router = useRouter()
  const { language } = useLanguage()
  
  const welcomeMsg = language === 'ar' 
    ? 'مرحباً! 🌙 أنا Kemeta AI، دليلك الخبير للسياحة في مصر. اسألني عن أي شيء يخص الرحلات، الثقافة، الأسعار أو الأماكن الخفية!'
    : 'Marhaba! 🌙 I am Kemeta AI, your expert Egypt travel guide. Ask me anything about trips, culture, prices, or hidden gems!'

  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: welcomeMsg }
  ])

  // Update welcome message if language changes and no conversation has started
  useEffect(() => {
    if (messages.length === 1 && messages[0].role === 'assistant') {
      setMessages([{ role: 'assistant', content: welcomeMsg }])
    }
  }, [language, welcomeMsg])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, lang: language }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not connect. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={fullPage ? "" : "glass-strong animate-slide-up"} style={{
      position: fullPage ? 'relative' : 'fixed', 
      bottom: fullPage ? 'auto' : '100px', 
      right: fullPage ? 'auto' : '32px', 
      zIndex: fullPage ? 1 : 998,
      width: fullPage ? '100%' : '380px', 
      height: fullPage ? '100%' : '520px', 
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden', 
      background: fullPage ? 'transparent' : undefined,
      boxShadow: fullPage ? 'none' : '0 24px 60px rgba(0,0,0,0.5)',
      borderRadius: fullPage ? '0' : undefined,
    }}>
      {/* Header */}
      <div style={{
        padding: '18px 20px', borderBottom: '1px solid var(--border-glass)',
        display: 'flex', alignItems: 'center', gap: '12px',
        background: 'rgba(200,169,110,0.05)',
      }}>
        {fullPage && (
          <button className="mobile-only-chat-back" onClick={() => router.push('/dashboard')} style={{
            background: 'none', border: 'none', color: 'var(--color-gold-primary)',
            cursor: 'pointer', fontSize: '20px', marginRight: '5px', padding: '5px',
            transform: language === 'ar' ? 'rotate(180deg)' : 'none'
          }}>
            <i className="fas fa-arrow-left" />
          </button>
        )}
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: 'var(--color-gold-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className="fas fa-robot" style={{ color: 'var(--color-black-bg)', fontSize: '18px' }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '15px' }}>Kemeta AI</div>
          <div style={{ fontSize: '11px', color: '#48bb78' }}>● Online — Kemeta Assistant</div>
        </div>
        {!fullPage && onClose && (
          <button onClick={onClose} style={{
            marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-secondary)',
            cursor: 'pointer', fontSize: '18px',
          }}>
            <i className="fas fa-times" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="chat-messages-scroll" style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            gap: '12px', alignItems: 'flex-end'
          }}>
            {msg.role === 'assistant' && (
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                background: 'var(--color-gold-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '4px', boxShadow: '0 4px 10px rgba(212,175,55,0.3)'
              }}>
                <i className="fas fa-robot" style={{ color: 'var(--color-black-bg)', fontSize: '16px' }} />
              </div>
            )}
            
            <div style={{
              maxWidth: '75%', padding: '14px 18px', 
              borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              background: msg.role === 'user' ? 'var(--color-gold-primary)' : 'rgba(255, 255, 255, 0.05)',
              border: msg.role === 'assistant' ? '1px solid rgba(212,175,55,0.2)' : 'none',
              color: msg.role === 'user' ? 'var(--color-black-bg)' : 'var(--text-main)',
              fontSize: '15px', lineHeight: 1.6, fontWeight: msg.role === 'user' ? 600 : 400,
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
            }}>
              {msg.content}
            </div>

            {msg.role === 'user' && (
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                background: 'var(--color-black-bg)', border: '2px solid var(--color-gold-primary)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '4px'
              }}>
                <i className="fas fa-user-astronaut" style={{ color: 'var(--color-gold-primary)', fontSize: '14px' }} />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
              background: 'var(--color-gold-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '4px', boxShadow: '0 4px 10px rgba(212,175,55,0.3)'
            }}>
              <i className="fas fa-robot" style={{ color: 'var(--color-black-bg)', fontSize: '16px' }} />
            </div>
            <div style={{
              padding: '14px 18px', borderRadius: '20px 20px 20px 4px',
              background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(212,175,55,0.2)',
              display: 'flex', gap: '6px', alignItems: 'center', height: '52px'
            }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: 'var(--color-gold-primary)', animation: `float 1s ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ 
        padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', 
        background: 'rgba(0,0,0,0.2)', display: 'flex', gap: '12px', alignItems: 'center' 
      }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', background: 'var(--color-black-bg)',
          borderRadius: '50px', border: '1px solid rgba(212,175,55,0.3)', padding: '6px 16px', gap: '10px'
        }}>
          <button 
            onClick={() => alert('Camera and Image upload will be available in the next update!')}
            title="Upload Image"
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '18px', padding: '5px' }}
          >
            <i className="fa-solid fa-camera"></i>
          </button>
          
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={language === 'ar' ? "اكتب رسالتك هنا..." : "Type your message..."}
            style={{ 
              flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', 
              outline: 'none', padding: '10px 5px', fontSize: '15px'
            }}
          />
          
          <button 
            onClick={() => alert('Voice note recording will be available in the next update!')}
            title="Record Voice"
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '18px', padding: '5px' }}
          >
            <i className="fa-solid fa-microphone"></i>
          </button>
        </div>
        
        <button onClick={sendMessage} style={{ 
          width: '50px', height: '50px', borderRadius: '50%', background: 'var(--color-gold-primary)',
          color: 'var(--color-black-bg)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', fontSize: '18px', boxShadow: '0 4px 15px rgba(212,175,55,0.3)', flexShrink: 0
        }}>
          <i className="fa-solid fa-paper-plane" />
        </button>
      </div>
    </div>
  )
}
