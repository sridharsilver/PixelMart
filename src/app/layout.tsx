import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageViewTracker } from "@/components/PageViewTracker";
import { PricingProvider } from "@/components/PricingProvider";
import { ScrollbarReveal } from "@/components/ScrollbarReveal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pixelmart.download")
  .trim()
  .replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PixelMart – Responsive HTML5 & Bootstrap Website Templates ($9.99)",
    template: "%s | PixelMart",
  },
  description:
    "Browse 177 responsive HTML5, CSS3, and Bootstrap website templates across 20 niches. Preview live demos and get instant ZIP downloads for $9.99 via Crypto.",
  keywords: [
    "HTML5 website templates",
    "Bootstrap 5 templates",
    "responsive website templates",
    "business HTML template",
    "agency website template",
    "eCommerce HTML template",
    "landing page template",
    "buy website templates with crypto",
    "PixelMart",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/admin-icon.svg",
  },
  openGraph: {
    type: "website",
    siteName: "PixelMart",
    url: siteUrl,
    title: "PixelMart – 177 Responsive HTML5 & Bootstrap Website Templates",
    description:
      "177 modern website template packages across 20 categories. Live demos & instant ZIP download for $9.99 each or $199 for all 177.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PixelMart – 177 Responsive HTML5 & Bootstrap Templates",
    description:
      "Preview live demos and download responsive HTML5, CSS3 & Bootstrap website templates for $9.99 each.",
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
        <PricingProvider>
          <ScrollbarReveal />
          <Header />
          <PageViewTracker />
          <main className="relative z-0 flex-1">{children}</main>
          <Footer />
        </PricingProvider>
      </body>
    </html>
  );
}
