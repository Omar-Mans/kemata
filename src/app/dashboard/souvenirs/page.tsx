import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import SouvenirsClient from './SouvenirsClient'

export default async function SouvenirsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/')
  }

  // Fetch souvenirs from DB if available, else pass an empty array
  // The client component will handle fallback mock data if array is empty
  let souvenirs = []
  try {
    const { data: dbData, error } = await supabase.from('souvenirs').select('*')
    if (!error && dbData) {
      souvenirs = dbData
    }
  } catch (err) {
    // Silently continue and let client component show mock data
  }

  return (
    <div className="dashboard-layout">
      <Navbar isDashboard={true} />
      <Sidebar />
      <div className="dashboard-main">
        <div style={{
          padding: '2rem',
          maxWidth: '1200px',
          margin: '0 auto',
          position: 'relative',
          paddingTop: '6rem'
        }}>
          <SouvenirsClient items={souvenirs || []} />
        </div>
      </div>
      <FloatingChat />
    </div>
  )
}
