const fs = require('fs');
const path = require('path');

const langDir = path.join(__dirname, 'public', 'lang');
const enPath = path.join(langDir, 'en.json');
const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));

const files = fs.readdirSync(langDir).filter(f => f.endsWith('.json') && f !== 'en.json');

files.forEach(file => {
  const filePath = path.join(langDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const newData = {};

  // Ensure all keys in en.json exist in this file
  // and in the exact same order as en.json
  for (const key of Object.keys(enData)) {
    if (data.hasOwnProperty(key) && data[key].trim() !== '') {
      // If the English value was updated ("Sweety" -> "Smart"), we might need to replace it?
      // For this script, we'll keep the current translation unless it's missing.
      // But wait! If we updated Sweety Guide in en.json, we might want to update it everywhere?
      // Since we don't translate here, let's just make sure Keys exist.
      newData[key] = data[key];
    } else {
      newData[key] = enData[key]; // Fill missing with English
    }
  }

  // Rewrite the file
  fs.writeFileSync(filePath, JSON.stringify(newData, null, 4), 'utf8');
  console.log(`Synchronized ${file}`);
});
