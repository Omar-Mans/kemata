import { createClient } from '@/utils/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ status: 'error', message: 'Email and password are required' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      return NextResponse.json({ status: 'error', message: error.message }, { status: 401 })
    }

    return NextResponse.json({ status: 'success', user: { id: data.user.id, email: data.user.email } })
  } catch {
    return NextResponse.json({ status: 'error', message: 'Internal server error' }, { status: 500 })
  }
}
