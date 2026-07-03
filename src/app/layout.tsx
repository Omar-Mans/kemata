import type { Metadata } from "next";
import { Inter } from 'next/font/google'
import "./globals.css";
import { LanguageProvider } from '@/contexts/LanguageContext';

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: "Kemeta — Discover Egypt",
  description: "AI-powered travel planning, smart maps, and souvenir marketplace for Egypt.",
  keywords: "Egypt travel, AI trip planner, Cairo, Luxor, Giza, tourism",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body className={inter.className}>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
