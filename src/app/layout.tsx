import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Inter_Tight, League_Gothic } from "next/font/google";
import { ServiceWorker } from "@/components/shell/ServiceWorker";
import "./globals.css";

const league = League_Gothic({ variable: "--font-league", subsets: ["latin"], display: "swap" });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const inter = Inter_Tight({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const plex = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Sur — The Ritual of Adventure", template: "%s · Sur" },
  description: "Films, athletes, community and coffee from Southern California. Watch, order, shop and show up — the ritual of adventure. (Concept demonstration.)",
  applicationName: "Sur",
  appleWebApp: { capable: true, title: "Sur", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", siteName: "Sur", images: ["/media/photos/surf-water-level.jpg"] },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efe7d6" },
    { media: "(prefers-color-scheme: dark)", color: "#15110d" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${league.variable} ${instrument.variable} ${inter.variable} ${plex.variable}`}>
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
