import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SAWAH — Discover Egypt",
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
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
