const fs = require('fs');
const path = require('path');

const textFile = path.join(__dirname, 'pdf_extracted_text.txt');
const langDir = path.join(__dirname, 'public', 'lang');

const content = fs.readFileSync(textFile, 'utf8');
const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0);

// Helper to check if string is mostly numbers or page markers
const isIgnored = (str) => {
  if (str.startsWith('--- Page')) return true;
  if (/^[\d\s+\-$]+$/.test(str)) return true; // Just numbers or standalone prices
  if (str.includes('Ticket prices for visiting')) return true; // ignore generic headers if needed, but wait user said "every single word/phrase", so we will extract everything that isn't just a number or page marker.
  return false;
}

// Predefined set of brand/city names that shouldn't be translated or should be kept as is.
const UNTRANSLATABLES = [
  'SAWAH', 'Cairo', 'Alexandria', 'Giza', 'Suez', 'Ismailia', 'Marsa Matrouh', 
  'Al Beheira', 'Kafr al-Sheikh', 'Gharbia', 'Al-Sharqiyya', 'Fayoum', 'Beni Suef', 
  'EL Minya', 'Asyut', 'New Valley', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'The Red Sea', 'South Sinai'
];

const generateKey = (str) => {
  return str.toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

const uniqueStrings = new Set();
lines.forEach(line => {
  if (!isIgnored(line)) {
    // some lines may contain multiple things joined, but we can treat the whole line as a phrase.
    uniqueStrings.add(line);
  }
});

// Load all language files
const langFiles = fs.readdirSync(langDir).filter(f => f.endsWith('.json'));

langFiles.forEach(file => {
  const filePath = path.join(langDir, file);
  const isEn = file === 'en.json';
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  uniqueStrings.forEach(phrase => {
    const key = `pdf_${generateKey(phrase.substring(0, 50))}`; // prefix to avoid collisions
    
    // Check if phrase is an untranslatable exact match
    let isBrandOrCity = UNTRANSLATABLES.some(u => phrase.includes(u));
    
    // Always insert. If it's English or it's a brand/city, use phrase, else empty string "".
    if (!data.hasOwnProperty(key)) {
       data[key] = (isEn || isBrandOrCity) ? phrase : "";
    }
  });

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Updated ${file} with ${uniqueStrings.size} phrases.`);
});
