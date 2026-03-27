import Navbar from '@/components/Navbar'
import { createClient } from '@/utils/supabase/server'

interface Souvenir {
  id: number | string
  name: string
  category: string
  price: number | string
  description?: string
  imageUrl?: string
}

export default async function MarketplacePage() {
  const supabase = await createClient()
  const { data } = await supabase.from('souvenirs').select('*')
  const souvenirs = data as Souvenir[]

  return (
    <main className="min-h-screen bg-[var(--gradient-hero)] pt-24 pb-12 px-6">
      <Navbar />
      
      <div className="max-w-6xl mx-auto flex flex-col gap-8 animate-slide-up">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold mb-2">
              The <span className="text-gold-gradient">Marketplace</span>
            </h1>
            <p className="text-secondary">Authentic Egyptian treasures delivered from heritage workshops to your doorstep.</p>
          </div>
          
          <div className="flex gap-2">
            {['All', 'Handcrafts', 'Textiles', 'Handicrafts'].map(cat => (
              <button key={cat} className={`px-4 py-2 rounded-full text-xs font-bold glass ${cat === 'All' ? 'text-primary' : 'text-secondary'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {souvenirs?.map((item: Souvenir) => (
            <div key={item.id} className="glass group overflow-hidden flex flex-col transition-all hover:translate-y-[-8px]">
              <div className="h-64 bg-white/5 relative flex items-center justify-center overflow-hidden">
                <i className={`fas ${
                  item.category === 'Handcrafts' ? 'fa-palette' : 
                  item.category === 'Textiles' ? 'fa-mitten' : 'fa-leaf'
                } text-[80px] text-white/10 group-hover:scale-110 transition-transform`} />
                <div className="absolute top-4 right-4 glass px-3 py-1 text-[10px] font-bold text-primary">
                  {item.category}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold">{item.name}</h3>
                  <span className="text-primary font-bold text-lg">{Number(item.price).toLocaleString()} EGP</span>
                </div>
                <p className="text-secondary text-sm mb-6 line-clamp-2 leading-relaxed">
                  {item.description || 'Handmade with care by local artisans using traditional Egyptian techniques.'}
                </p>
                
                <button className="btn-gold w-full flex items-center justify-center gap-2 mt-auto">
                  <i className="fas fa-shopping-cart text-sm" />
                  Request Item
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
