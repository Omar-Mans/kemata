import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, country, primaryLanguage } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ status: 'error', message: 'Name, email, and password are required' }, { status: 400 })
    }

    const supabase = await createClient()

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, country, primaryLanguage: primaryLanguage || 'en' }
      }
    })

    if (authError) {
      return NextResponse.json({ status: 'error', message: authError.message }, { status: 400 })
    }

    // Insert profile into users table
    if (authData.user) {
      await supabase.from('users').insert({
        id: authData.user.id,
        name,
        email,
        country: country || '',
        primary_language: primaryLanguage || 'en',
      })
    }

    return NextResponse.json({ status: 'success', message: 'Account created. Please check your email.' })
  } catch {
    return NextResponse.json({ status: 'error', message: 'Internal server error' }, { status: 500 })
  }
}
