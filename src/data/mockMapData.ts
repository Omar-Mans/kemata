export const touristPlaces = [
  { id: 't1', name: 'Giza Pyramids', lat: 29.9792, lng: 31.1342, icon: 'fa-monument', desc: 'Ancient pyramid complex in Giza.' },
  { id: 't2', name: 'Luxor Temple', lat: 25.6989, lng: 32.6396, icon: 'fa-vihara', desc: 'Large Ancient Egyptian temple complex.' },
  { id: 't3', name: 'Aswan High Dam', lat: 23.9702, lng: 32.8756, icon: 'fa-water', desc: 'Modern engineering marvel.' },
  { id: 't4', name: 'Egyptian Museum', lat: 30.0478, lng: 31.2336, icon: 'fa-building-columns', desc: 'Home to extensive collection.' }
];

export const mapData = {
  hospitals: [
    { id: 'h1', name: 'Dar Al Fouad Hospital', lat: 30.0152, lng: 30.9737 },
    { id: 'h2', name: 'Kasr Al Ainy', lat: 30.0305, lng: 31.2263 },
    { id: 'h3', name: 'As-Salam International', lat: 29.9634, lng: 31.2581 }
  ],
  police: [
    { id: 'p1', name: 'Giza Police Station', lat: 30.0346, lng: 31.2155 },
    { id: 'p2', name: 'Zamalek Police Branch', lat: 30.0610, lng: 31.2215 }
  ],
  restaurants: [
    { id: 'r1', name: 'Abou El Sid (Zamalek)', lat: 30.0626, lng: 31.2213 },
    { id: 'r2', name: 'Andrea El Mariouteya', lat: 29.9984, lng: 31.1856 },
    { id: 'r3', name: 'Koshary Abou Tarek', lat: 30.0505, lng: 31.2373 }
  ],
  dangerousZones: [
    { lat: 29.9500, lng: 31.1000, radius: 2500, desc: 'Heavy Construction & Traffic' },
    { lat: 30.0800, lng: 31.3000, radius: 4000, desc: 'Remote area, low municipal lighting' }
  ]
};
