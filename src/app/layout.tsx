import type { Metadata, Viewport } from "next";
import { Anek_Latin, Hind } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE } from "@/config/site";
import { organizationLd, websiteLd } from "@/lib/seo";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/ui";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], variable: "--font-anek", display: "swap" });
const hind = Hind({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-hind", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.tagline,
  robots: SITE.indexable ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: false },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${anek.variable} ${hind.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <JsonLd data={[organizationLd, websiteLd]} />
        <Analytics />
      </body>
    </html>
  );
}
