const fs = require('fs');
const pdfParse = require('pdf-parse');

const dataBuffer = fs.readFileSync('D:\\SAWAH_Publish\\ticket-english-5-11-2024-1.pdf');

pdfParse(dataBuffer).then(function(data) {
    fs.writeFileSync('D:\\SAWAH_Publish\\pdf_extracted_text.txt', data.text);
    console.log('PDF extracted successfully!');
}).catch(function(err) {
    console.error('Error parsing PDF:', err);
});
