import { Suspense } from 'react'
import AuthClient from './AuthClient'

export default function AuthPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="fa-solid fa-circle-notch fa-spin text-gold" style={{ fontSize: '2rem' }}></i></div>}>
      <AuthClient />
    </Suspense>
  )
}
