import Navbar from '@/components/Navbar'
import SmartMap from '@/components/SmartMap'

export default function MapPage() {
  return (
    <main className="min-h-screen bg-[var(--gradient-hero)] pt-24 pb-12 px-6">
      <Navbar />
      
      <div className="max-w-6xl mx-auto flex flex-col gap-6 animate-slide-up">
        <div>
          <h1 className="text-4xl font-extrabold mb-2">
            Smart <span className="text-gold-gradient">Explorer</span>
          </h1>
          <p className="text-secondary">Find essential services and top attractions around you in real-time.</p>
        </div>
        
        <div className="h-[70vh]">
          <SmartMap />
        </div>
      </div>
    </main>
  )
}
