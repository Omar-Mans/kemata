const fs = require('fs');
const path = require('path');

console.log("Starting SAWAH safe cleanup and i18n synchronization...");

// 1. Files to Delete
const filesToDelete = [
  'extract_places.py',
  'generate_db.js',
  'parse_pdf.js',
  'update_langs.cjs',
  'ticket-english-5-11-2024-1.pdf',
  'parse_pdf_to_langs.js'
];

filesToDelete.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log(`[CLEANUP] Deleted dead file: ${file}`);
    } catch (e) {
      console.log(`[CLEANUP ERROR] Failed to delete ${file}:`, e.message);
    }
  }
});
console.log("Cleanup Complete! Proceeding to i18n extraction...\n");

// 2. i18n PDF Synchronization
const textFile = path.join(__dirname, 'pdf_extracted_text.txt');
const langDir = path.join(__dirname, 'public', 'lang');

if (fs.existsSync(textFile)) {
  const content = fs.readFileSync(textFile, 'utf8');
  // Handle Windows CRLF properly
  const lines = content.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const isIgnored = (str) => {
    if (str.startsWith('--- Page')) return true;
    if (/^[\d\s+\-$]+$/.test(str)) return true;
    if (str.includes('Ticket prices for visiting')) return true;
    return false;
  }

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
      uniqueStrings.add(line);
    }
  });

  const langFiles = fs.readdirSync(langDir).filter(f => f.endsWith('.json'));

  langFiles.forEach(file => {
    const filePath = path.join(langDir, file);
    const isEn = file === 'en.json';
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    uniqueStrings.forEach(phrase => {
      // Create a stable shorter key using the first 40 chars
      const baseKey = generateKey(phrase.substring(0, 40));
      const key = `pdf_${baseKey}`;
      
      const isBrandOrCity = UNTRANSLATABLES.some(u => phrase.includes(u));
      
      if (!data.hasOwnProperty(key)) {
         data[key] = (isEn || isBrandOrCity) ? phrase : "";
      }
    });

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`[i18n] Successfully updated ${file} with missing PDF strings.`);
  });
  console.log("\ni18n Synchronization fully completed!");
} else {
  console.log("[i18n ERROR] pdf_extracted_text.txt not found.");
}
