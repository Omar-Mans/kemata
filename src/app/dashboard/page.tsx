import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  const { data: trips } = await supabase
    .from('trips')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main">
        <DashboardClient user={user} trips={trips || []} />
      </div>
      <FloatingChat />
    </div>
  )
}
