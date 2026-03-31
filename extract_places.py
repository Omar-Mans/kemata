import PyPDF2
import os

pdf_path = r'D:\SAWAH_Publish\ticket-english-5-11-2024-1.pdf'
output_path = r'D:\SAWAH_Publish\sawah-nextjs\pdf_extracted_text.txt'

try:
    with open(pdf_path, 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for i, page in enumerate(reader.pages):
            text += f"\n--- Page {i + 1} ---\n"
            text += page.extract_text()
            
    with open(output_path, 'w', encoding='utf-8') as out_file:
        out_file.write(text)
        
    print(f"Successfully extracted {len(reader.pages)} pages to {output_path}")
except Exception as e:
    print(f"Error parsing PDF: {e}")
