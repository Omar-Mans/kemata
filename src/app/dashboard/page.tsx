import Navbar from '@/components/Navbar'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth')
  }

  const { data: trips } = await supabase
    .from('trips')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-[var(--gradient-hero)] pt-24 pb-12 px-6">
      <Navbar />
      
      <div className="max-w-6xl mx-auto flex flex-col gap-10 animate-slide-up">
        {/* Profile Card */}
        <div className="glass-strong p-8 flex flex-col md:flex-row items-center gap-8">
          <div className="w-24 h-24 rounded-full bg-gradient-gold p-1">
            <div className="w-full h-full rounded-full bg-dark flex items-center justify-center">
              <i className="fas fa-user text-4xl text-primary" />
            </div>
          </div>
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-3xl font-extrabold mb-1">
              Marhaba, <span className="text-gold-gradient">{user.user_metadata?.name || 'Traveler'}</span>
            </h1>
            <p className="text-secondary mb-4">{user.email}</p>
            <div className="flex justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 text-xs">
                <i className="fas fa-globe-africa text-primary" />
                <span>{user.user_metadata?.country || 'Egypt'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <i className="fas fa-language text-primary" />
                <span>{user.user_metadata?.primaryLanguage || 'English'}</span>
              </div>
            </div>
          </div>
          <button className="btn-outline py-2 px-6" onClick={async () => {
            'use server'
            const s = await createClient()
            await s.auth.signOut()
            redirect('/')
          }}>
            Sign Out
          </button>
        </div>

        {/* Saved Trips */}
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <i className="fas fa-suitcase text-primary" />
            My Saved <span className="text-gold-gradient">Trips</span>
          </h2>
          
          {trips && trips.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <Link key={trip.id} href={`/trips/${trip.id}`} className="no-underline">
                  <div className="glass p-6 group transition-all hover:bg-white/10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-primary/10 p-3 rounded-xl">
                        <i className="fas fa-map-marked-alt text-primary text-xl" />
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
                        {trip.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{trip.title}</h3>
                    <div className="flex gap-4 text-xs text-secondary mt-auto">
                      <span><i className="far fa-calendar mr-1" /> {trip.duration} Days</span>
                      <span><i className="fas fa-coins mr-1" /> {Number(trip.budget).toLocaleString()} EGP</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="glass p-12 text-center">
              <p className="text-secondary mb-6">You haven't generated any trips yet.</p>
              <Link href="/">
                <button className="btn-gold">Create My First Trip</button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
