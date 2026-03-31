import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import MapWrapper from './MapWrapper'

export default async function MapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main chat-main-container" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', marginTop: '80px' }}>
        <MapWrapper />
      </div>
      <FloatingChat />
    </div>
  )
}
