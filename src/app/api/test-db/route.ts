import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Test 1: Can we reach Supabase?
    const { data: userData, error: userError } = await supabase.auth.getUser()

    // Test 2: Can we query the souvenirs table?
    const { data: souvenirs, error: souvenirError } = await supabase
      .from('souvenirs')
      .select('id, name')
      .limit(3)

    // Test 3: Can we query the trips table?
    const { data: trips, error: tripsError } = await supabase
      .from('trips')
      .select('id')
      .limit(1)

    return NextResponse.json({
      connection: 'success',
      supabase_url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      auth_session: userData?.user ? 'logged in' : 'guest',
      tables: {
        souvenirs: souvenirError
          ? { error: souvenirError.message, hint: 'Table may not exist — run supabase_schema.sql first!' }
          : { ok: true, sample: souvenirs },
        trips: tripsError
          ? { error: tripsError.message, hint: 'Table may not exist — run supabase_schema.sql first!' }
          : { ok: true, count: trips?.length },
      },
    })
  } catch (error) {
    return NextResponse.json({
      connection: 'failed',
      error: String(error),
    }, { status: 500 })
  }
}
