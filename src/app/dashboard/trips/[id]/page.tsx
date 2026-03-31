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
      <div className="dashboard-main h-screen overflow-y-auto" style={{ paddingTop: '100px', paddingLeft: '20px', paddingRight: '20px', minHeight: '100vh' }}>
         <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <TripViewer id={id} isDashboard={true} />
         </div>
      </div>
      <FloatingChat />
    </div>
  )
}
