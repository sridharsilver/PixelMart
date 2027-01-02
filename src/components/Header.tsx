"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3, Menu, Sparkles, X } from "lucide-react";
import { usePricing } from "@/components/PricingProvider";

const NAV_LINKS = [
  { href: "/", label: "All Templates" },
  { href: "/category/agency", label: "Agency" },
  { href: "/category/business", label: "Business" },
  { href: "/category/ecommerce", label: "eCommerce" },
  { href: "/category/landing-page", label: "Landing" },
  { href: "/blog", label: "Blog" },
  { href: "/orders", label: "Track Order" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const { singlePrice } = usePricing();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/demo/") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-b from-[#050814]/95 via-[#050814]/70 to-transparent px-3 pb-2 pt-3 sm:px-6">
      <div className="glass-header mx-auto flex h-16 max-w-7xl items-center justify-between rounded-2xl px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30 transition group-hover:scale-105">
            <Layers3 className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            Pixel
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">
              Mart
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-medium text-slate-300 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl px-3.5 py-2 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>${singlePrice.toFixed(2)} Flat</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-xl text-white transition hover:bg-white/15 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="glass-header mx-auto mt-2 grid max-w-7xl grid-cols-2 gap-1.5 rounded-2xl p-3 md:hidden"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/35 to-cyan-500/25 text-white"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
