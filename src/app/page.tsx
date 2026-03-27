'use client'

import { useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import ChatWidget from '@/components/ChatWidget'
import TripModal from '@/components/TripModal'

export default function HomePage() {
  const [showChat, setShowChat] = useState(false)
  const [showTripModal, setShowTripModal] = useState(false)

  return (
    <main style={{ background: 'var(--gradient-hero)', minHeight: '100vh' }}>
      <Navbar />

      {/* HERO SECTION */}
      <section style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
        padding: '120px 40px 80px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Background decorators */}
        <div style={{
          position: 'absolute', top: '20%', left: '10%', width: '300px', height: '300px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(200,169,110,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '10%', width: '400px', height: '400px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(233,69,96,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="animate-slide-up" style={{ maxWidth: '800px' }}>
          <div style={{
            display: 'inline-block', padding: '6px 20px', borderRadius: '50px',
            background: 'rgba(200,169,110,0.1)', border: '1px solid rgba(200,169,110,0.3)',
            fontSize: '13px', color: 'var(--primary)', marginBottom: '24px', letterSpacing: '1px',
          }}>
            🏛️ AI-Powered Egypt Travel
          </div>
          <h1 style={{ fontSize: 'clamp(48px, 8vw, 88px)', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px' }}>
            Discover Egypt
            <br />
            <span className="text-gold-gradient">Like Never Before</span>
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 40px', lineHeight: 1.7 }}>
            AI-powered trip planning, real-time smart maps, and authentic souvenir marketplace — all in one place.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-gold" onClick={() => setShowTripModal(true)}
              style={{ padding: '14px 36px', fontSize: '16px' }}>
              <i className="fas fa-magic" style={{ marginRight: '8px' }} />
              Generate My Trip
            </button>
            <button className="btn-outline" onClick={() => setShowChat(true)}
              style={{ padding: '14px 36px', fontSize: '16px' }}>
              <i className="fas fa-robot" style={{ marginRight: '8px' }} />
              Ask SAWAH AI
            </button>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section style={{ padding: '80px 40px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 700, marginBottom: '16px' }}>
            Everything You Need for <span className="text-gold-gradient">Egypt</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>Four powerful features, one seamless experience.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
          {[
            { icon: 'fas fa-robot', title: 'AI Chatbot', desc: 'Ask anything about Egypt — prices, safety tips, culture, hidden gems. Powered by Llama 3.3.', color: '#667eea' },
            { icon: 'fas fa-map-marked-alt', title: 'Trip Generator', desc: 'Get a full multi-day itinerary tailored to your budget, interests, and travel pace.', color: '#c8a96e' },
            { icon: 'fas fa-map', title: 'Smart Map', desc: 'Real-time map with nearby restaurants, hospitals, hotels, and police stations.', color: '#48bb78' },
            { icon: 'fas fa-shopping-bag', title: 'Souvenir Market', desc: 'Authentic Egyptian souvenirs — papyrus, alabaster, cotton, and more.', color: '#e94560' },
          ].map((feature) => (
            <div key={feature.title} className="glass"
              style={{ padding: '32px', transition: 'all 0.3s ease', cursor: 'default' }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-6px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 16px 40px rgba(0,0,0,0.4)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '16px',
                background: `${feature.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '20px',
              }}>
                <i className={feature.icon} style={{ fontSize: '24px', color: feature.color }} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>{feature.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.7 }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FLOATING CHAT BUTTON */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="animate-glow"
        style={{
          position: 'fixed', bottom: '32px', right: '32px', zIndex: 999,
          width: '60px', height: '60px', borderRadius: '50%',
          background: 'var(--gradient-gold)', border: 'none', cursor: 'pointer',
          boxShadow: 'var(--shadow-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.3s ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.1)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
        <i className={`fas ${showChat ? 'fa-times' : 'fa-robot'}`} style={{ fontSize: '22px', color: '#0a0a1a' }} />
      </button>

      {/* CHAT WIDGET */}
      {showChat && <ChatWidget onClose={() => setShowChat(false)} />}

      {/* TRIP MODAL */}
      {showTripModal && <TripModal onClose={() => setShowTripModal(false)} />}
    </main>
  )
}
