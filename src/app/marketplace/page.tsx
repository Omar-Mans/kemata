import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function MarketplacePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main flex items-center justify-center min-h-screen">
        <div className="text-center">
          <i className="fa-solid fa-store fa-3x text-gold mb-4"></i>
          <h1 className="text-4xl font-bold text-white mb-2">Marketplace <span className="text-gold-gradient">Coming Soon</span></h1>
          <p className="text-secondary max-w-md mx-auto">
            We are working hard to build a premium souvenir marketplace. Check back later to discover authentic local treasures!
          </p>
        </div>
      </div>
      <FloatingChat />
    </div>
  )
}
