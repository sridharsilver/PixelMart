import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "PixelMart Admin",
  description: "Private dashboard to monitor PixelMart traffic and orders.",
  manifest: "/manifest.json",
  robots: { index: false, follow: false },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PM Admin",
  },
  icons: {
    icon: "/admin-icon.svg",
    apple: "/admin-icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#050814",
  viewportFit: "cover",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
