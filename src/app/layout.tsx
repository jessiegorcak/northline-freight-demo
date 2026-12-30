import { CinematicPolishLayer } from "@/components/CinematicPolishLayer";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ClutchConciergeDock } from "@/components/ClutchConciergeDock";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Northline Freight — Cross-Border Precision Logistics | Vancouver · Seattle · Calgary · LA",
  description:
    "C-TPAT Tier 3 certified cross-border cold-chain, dedicated dry van, and heavy-haul freight carrier headquartered in Metro Vancouver. Instant lane quotes and real-time ELD telemetry.",
  openGraph: {
    title: "Northline Freight — Cross-Border Precision Logistics",
    description:
      "C-TPAT Tier 3 · USDOT · BC NSC · IFTA. Photoreal cross-border trucking & cold-chain logistics along the Pacific Northwest & Western Corridor.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06080c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="bg-[#06080c] text-[#f4f6f8] antialiased selection:bg-[#e87a24]/30">
        <CinematicPolishLayer />
        <SmoothScroll />
        {children}
        <ClutchConciergeDock
          brandSlug="northline"
          brandName="Northline Freight"
          tagline="24/7 Cross-Border Dispatch AI"
          accent="#e87a24"
          theme="dark"
          apiUrl="https://signature-3d-web-production.up.railway.app/api/concierge"
          services={[
            { name: "Dedicated Cross-Border FTL Lane", price: "Instant Quote" },
            { name: "Temperature-Controlled Reefer", price: "C-TPAT Certified" },
            { name: "Expedited Team-Driver Express", price: "24/7 GPS" },
          ]}
          quickPrompts={[
            "What cross-border lanes and certifications do you hold?",
            "Can you handle temperature-controlled freight?",
            "Help me request a fast lane quote",
          ]}
          ctaLabel="Request Freight Quote"
        />
      </body>
    </html>
  );
}
