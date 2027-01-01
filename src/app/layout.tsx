import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PixelMart – Responsive HTML5 & Bootstrap Website Templates ($9.99)",
    template: "%s | PixelMart",
  },
  description:
    "Browse 177 responsive HTML5, CSS3, and Bootstrap website templates across 20 niches. Instant ZIP download for $9.99 via Crypto (USDT, BTC, ETH, SOL).",
  openGraph: {
    type: "website",
    siteName: "PixelMart",
    title: "PixelMart – Responsive HTML5 & Bootstrap Website Templates",
    description:
      "177 modern website template packages across 20 categories. Flat $9.99 each with instant Crypto checkout.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const demoOrigin = (() => {
    try {
      const raw = (process.env.NEXT_PUBLIC_DEMO_BASE_URL || "").trim();
      return raw ? new URL(raw).origin : null;
    } catch {
      return null;
    }
  })();

  return (
    <html lang="en" className={inter.variable}>
      <head>
        {demoOrigin && (
          <>
            <link rel="preconnect" href={demoOrigin} crossOrigin="" />
            <link rel="dns-prefetch" href={demoOrigin} />
          </>
        )}
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased text-slate-100">
        <div className="aurora-bg" aria-hidden="true" />
        <div className="aurora-grid" aria-hidden="true" />
        <Header />
        <main className="relative z-0 flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
