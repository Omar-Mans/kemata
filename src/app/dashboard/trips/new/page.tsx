import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import FloatingChat from '@/components/FloatingChat'
import TripGeneratorClient from './TripGeneratorClient'

export default function TripGeneratorPage() {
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
          <TripGeneratorClient />
        </div>
      </div>
      <FloatingChat />
    </div>
  )
}
