import type { Metadata } from "next";
import { Playfair_Display, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Lokavana — Riverside Farmstay | Luxury Nature Retreat",
  description:
    "Stay surrounded by flowing water, fresh air, and peaceful nature at Lokavana. An eco-friendly riverside farmstay offering luxurious rooms, organic living, and authentic farmstay experiences.",
  keywords: [
    "farmstay",
    "riverside resort",
    "eco-friendly",
    "nature retreat",
    "Lokavana",
    "luxury farmstay",
    "organic living",
  ],
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "Lokavana — Riverside Farmstay",
    description:
      "A peaceful riverside escape surrounded by nature. Experience luxury, sustainability, and tranquility.",
    type: "website",
    locale: "en_US",
    siteName: "Lokavana",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${outfit.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#173A2D",
              color: "#F6F2E8",
              border: "1px solid #A88E52",
            },
          }}
        />
      </body>
    </html>
  );
}
