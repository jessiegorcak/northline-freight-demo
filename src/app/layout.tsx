import { CinematicPolishLayer } from "@/components/CinematicPolishLayer";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";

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
      </body>
    </html>
  );
}
