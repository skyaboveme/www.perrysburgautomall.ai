import type { Metadata } from "next";
import { FloatingAiChat } from "@/components/FloatingAiChat";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/dealerships";
import { buildCampusOrganizationGraph } from "@/lib/seo/schema";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    default:
      "PerrysburgAutoMall.AI | Unified Buick, GMC, VW, Volvo & Pre-Owned Inventory in Perrysburg, OH",
    template: "%s | PerrysburgAutoMall.AI",
  },
  description:
    "Search live unified vehicle inventory across Cronin Buick GMC, Volkswagen of Perrysburg, Volvo Cars of Perrysburg, and Pre-Owned & Commercial at 26875 N. Dixie Hwy, Perrysburg, OH.",
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7F7F7] text-[#141414]">
        <JsonLd data={buildCampusOrganizationGraph()} />
        <Header />
        {children}
        <Footer />
        <FloatingAiChat />
      </body>
    </html>
  );
}
