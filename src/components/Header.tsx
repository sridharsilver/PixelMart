import Link from "next/link";
import { Layers3 } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm transition group-hover:scale-105">
            <Layers3 className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Pixel<span className="text-indigo-600">Mart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="transition hover:text-indigo-600">
            All Templates
          </Link>
          <Link href="/category/agency" className="transition hover:text-indigo-600">
            Agency
          </Link>
          <Link href="/category/business" className="transition hover:text-indigo-600">
            Business
          </Link>
          <Link href="/category/ecommerce" className="transition hover:text-indigo-600">
            eCommerce
          </Link>
          <Link href="/category/landing-page" className="transition hover:text-indigo-600">
            Landing Pages
          </Link>
          <Link href="/license" className="transition hover:text-indigo-600">
            License
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#catalog"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600"
          >
            Browse — $9.99
          </Link>
        </div>
      </div>
    </header>
  );
}
