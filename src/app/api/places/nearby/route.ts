import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = parseFloat(searchParams.get('lat') || '30.0444')
  const lng = parseFloat(searchParams.get('lng') || '31.2357')
  const radius = parseFloat(searchParams.get('radius') || '3')
  const apiKey = process.env.GEOAPIFY_API_KEY

  if (!apiKey) {
    return NextResponse.json({ status: 'error', message: 'Geoapify API key not configured' }, { status: 500 })
  }

  const radiusMeters = radius * 1000
  const categories = {
    restaurants: 'catering.restaurant',
    police: 'service.police',
    hospitals: 'healthcare.hospital',
    hotels: 'accommodation.hotel',
  }

  async function fetchCategory(categoryKey: string, geoCategory: string) {
    const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(geoCategory)}&filter=circle:${lng},${lat},${radiusMeters}&limit=10&apiKey=${apiKey}`
    try {
      const res = await fetch(url)
      if (!res.ok) return []
      const data = await res.json()
      return (data.features || []).map((f: {
        properties: { place_id?: string; name?: string; street?: string; formatted?: string; address_line2?: string };
        geometry: { coordinates: number[] }
      }) => ({
        id: f.properties.place_id || Math.random().toString(36),
        name: f.properties.name || f.properties.street || 'Unnamed Place',
        category: categoryKey,
        lat: f.geometry.coordinates[1],
        lng: f.geometry.coordinates[0],
        address: f.properties.formatted || f.properties.address_line2 || 'Address unknown',
      }))
    } catch {
      return []
    }
  }

  const results = await Promise.all(
    Object.entries(categories).map(([key, geo]) => fetchCategory(key, geo).then(data => ({ key, data })))
  )

  const resultsMap: Record<string, unknown[]> = {}
  results.forEach(({ key, data }) => { resultsMap[key] = data })

  return NextResponse.json({
    status: 'success',
    center: { lat, lng },
    radius,
    results: resultsMap,
  })
}
