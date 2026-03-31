const fs = require('fs');

const rawText = fs.readFileSync('D:\\SAWAH_Publish\\sawah-nextjs\\pdf_extracted_text.txt', 'utf-8');

// Simplified mapping of known locations to Coordinates + Categories + Duration for the MVP
const ENRICH_DATA = {
  "Salah al-Din al-Ayyubi Citadel": { lat: 30.0299, lng: 31.2611, category: "History", duration: 3, district: "Old Cairo" },
  "Baron Empain Palace": { lat: 30.0866, lng: 31.3303, category: "Culture", duration: 1.5, district: "Heliopolis" },
  "Mosque of ibn Tulun": { lat: 30.0287, lng: 31.2495, category: "History", duration: 1, district: "Old Cairo" },
  "The Egyptian Museum in Cairo": { lat: 30.0478, lng: 31.2336, category: "History", duration: 3, district: "Downtown" },
  "National Museum of Egyptian Civilization": { lat: 30.0084, lng: 31.2481, category: "History", duration: 3, district: "Fustat" },
  "Giza Necropolis": { lat: 29.9792, lng: 31.1342, category: "History", duration: 4, district: "Giza" },
  "Saqqara Area": { lat: 29.8713, lng: 31.2165, category: "History", duration: 3, district: "Giza South" },
  "Qaitbay Citadel": { lat: 31.2140, lng: 29.8856, category: "History", duration: 2, district: "Alexandria Coast" },
  "Karnak Temples": { lat: 25.7188, lng: 32.6573, category: "History", duration: 3, district: "East Bank Luxor" },
  "Luxor Temple": { lat: 25.6998, lng: 32.6396, category: "History", duration: 2, district: "East Bank Luxor" },
  "Valley of the Kings": { lat: 25.7402, lng: 32.6014, category: "History", duration: 4, district: "West Bank Luxor" },
  "Temple of Hatshepsut": { lat: 25.7380, lng: 32.6065, category: "History", duration: 2, district: "West Bank Luxor" },
  "Abu Simbel Temples": { lat: 22.3369, lng: 31.6258, category: "History", duration: 2, district: "Abu Simbel" },
  "Temple of Philae": { lat: 24.0255, lng: 32.8844, category: "History", duration: 2, district: "Aswan" },
  "Hurghada Museum": { lat: 27.1920, lng: 33.8260, category: "Culture", duration: 2, district: "Hurghada" }
};

const DB = [];
const lines = rawText.split('\n').filter(l => l.trim() !== '');

let currentCity = 'Cairo'; // Default

// Minimal parser to grab the top enriched locations for the AI Engine demo
for (const [name, enrich] of Object.entries(ENRICH_DATA)) {
  // Find price in raw text roughly
  let price = 500; // default foreign price
  for (const line of lines) {
    if (line.includes(name)) {
      const match = line.match(/(\d+)\s+From/);
      if (match) price = parseInt(match[1]);
      break;
    }
  }

  // Derive city
  if (enrich.district.includes('Cairo') || enrich.district.includes('Downtown') || enrich.district.includes('Heliopolis') || enrich.district.includes('Fustat')) currentCity = 'Cairo';
  if (enrich.district.includes('Giza')) currentCity = 'Giza';
  if (enrich.district.includes('Luxor')) currentCity = 'Luxor';
  if (enrich.district.includes('Aswan') || enrich.district.includes('Abu Simbel')) currentCity = 'Aswan';
  if (enrich.district.includes('Alexandria')) currentCity = 'Alexandria';
  if (enrich.district.includes('Hurghada')) currentCity = 'Red Sea';

  DB.push({
    id: `site_${DB.length + 1}`,
    name: name,
    city: currentCity,
    category: enrich.category,
    district: enrich.district,
    lat: enrich.lat,
    lng: enrich.lng,
    price_egp: price,
    estimated_duration_hrs: enrich.duration,
    opening_hours: "09:00 - 17:00" // Simplified for MVP
  });
}

// Ensure dir exists
if (!fs.existsSync('D:\\SAWAH_Publish\\sawah-nextjs\\src\\data')) {
  fs.mkdirSync('D:\\SAWAH_Publish\\sawah-nextjs\\src\\data');
}

fs.writeFileSync('D:\\SAWAH_Publish\\sawah-nextjs\\src\\data\\sawah_places.json', JSON.stringify(DB, null, 2));
console.log(`Extracted & Enriched ${DB.length} core tourist sites to JSON Database.`);
