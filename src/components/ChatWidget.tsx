'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function ChatWidget({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Marhaba! 🌙 I am SAWAH AI, your expert Egypt travel guide. Ask me anything about trips, culture, prices, or hidden gems!' }
  ])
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
        body: JSON.stringify({ message: userMsg, lang: 'en' }),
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
    <div className="glass-strong animate-slide-up" style={{
      position: 'fixed', bottom: '100px', right: '32px', zIndex: 998,
      width: '380px', height: '520px', display: 'flex', flexDirection: 'column',
      overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
    }}>
      {/* Header */}
      <div style={{
        padding: '18px 20px', borderBottom: '1px solid var(--border-glass)',
        display: 'flex', alignItems: 'center', gap: '12px',
        background: 'rgba(200,169,110,0.05)',
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: 'var(--gradient-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <i className="fas fa-robot" style={{ color: '#0a0a1a', fontSize: '18px' }} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '15px' }}>SAWAH AI</div>
          <div style={{ fontSize: '11px', color: '#48bb78' }}>● Online — Groq Llama 3.3</div>
        </div>
        <button onClick={onClose} style={{
          marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-secondary)',
          cursor: 'pointer', fontSize: '18px',
        }}>
          <i className="fas fa-times" />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '80%', padding: '10px 14px', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: msg.role === 'user' ? 'var(--gradient-gold)' : 'rgba(255,255,255,0.07)',
              color: msg.role === 'user' ? '#0a0a1a' : 'var(--text-primary)',
              fontSize: '14px', lineHeight: 1.6, fontWeight: msg.role === 'user' ? 600 : 400,
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '6px', padding: '10px 14px' }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: 'var(--primary)', animation: `float 1s ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-glass)', display: 'flex', gap: '10px' }}>
        <input
          className="input-glass"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Ask about Egypt..."
          style={{ flex: 1, borderRadius: '50px' }}
        />
        <button className="btn-gold" onClick={sendMessage}
          style={{ padding: '10px 20px', borderRadius: '50px', fontSize: '14px' }}>
          <i className="fas fa-paper-plane" />
        </button>
      </div>
    </div>
  )
}
