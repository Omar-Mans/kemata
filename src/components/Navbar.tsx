'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [supabase.auth])

  return (
    <nav className="fixed top-0 left-0 right-0 z-[1000] px-6 py-4 flex items-center justify-between bg-[rgba(10,10,26,0.8)] backdrop-blur-3xl border-b border-[rgba(200,169,110,0.1)]">
      <Link href="/" className="no-underline">
        <div className="text-2xl font-extrabold tracking-[4px] text-gold-gradient">
          SAWAH
        </div>
      </Link>
      
      <div className="flex gap-8 items-center">
        {[
          { name: 'Home', href: '/' },
          { name: 'Smart Map', href: '/map' },
          { name: 'Marketplace', href: '/marketplace' },
        ].map(item => (
          <Link 
            key={item.name} 
            href={item.href}
            className="text-secondary no-underline text-xs font-bold hover:text-primary transition-colors"
          >
            {item.name}
          </Link>
        ))}

        {user ? (
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-secondary no-underline text-xs font-bold hover:text-primary transition-colors">
              <i className="fas fa-user-circle mr-2" />
              {user.user_metadata?.name || 'Profile'}
            </Link>
          </div>
        ) : (
          <div className="flex gap-4 items-center">
            <Link href="/auth">
              <button className="btn-outline py-2 px-6 text-xs">Sign In</button>
            </Link>
            <Link href="/auth?tab=signup">
              <button className="btn-gold py-2 px-6 text-xs">Join Now</button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
