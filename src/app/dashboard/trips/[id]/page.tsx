import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import TripViewer from '@/components/TripViewer'

export default async function DashboardTripPage(props: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  const { id } = await props.params

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main">
         <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', paddingTop: '100px' }}>
            <TripViewer id={id} isDashboard={true} />
         </div>
      </div>
      <FloatingChat />
    </div>
  )
}
