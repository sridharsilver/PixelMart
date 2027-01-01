"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Coins, Monitor, Smartphone, Tablet } from "lucide-react";

interface DemoViewerProps {
  slug: string;
  heading: string;
  price: number;
  demoUrl: string;
}

type ViewportMode = "desktop" | "tablet" | "mobile";

const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

export function DemoViewer({ slug, heading, price, demoUrl }: DemoViewerProps) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#050814]">
      {/* Top Glass Preview Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-slate-950/90 px-3 backdrop-blur-xl sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/templates/${slug}`}
            className="glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition hover:border-cyan-400/60 hover:bg-white/15"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <p className="truncate text-xs font-semibold text-slate-200 sm:text-sm">{heading}</p>
        </div>

        {/* Device Switcher */}
        <div className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 md:flex">
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            aria-label="Desktop view"
            className={`rounded-lg p-1.5 transition ${
              viewport === "desktop"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport("tablet")}
            aria-label="Tablet view"
            className={`rounded-lg p-1.5 transition ${
              viewport === "tablet"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Tablet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            aria-label="Mobile view"
            className={`rounded-lg p-1.5 transition ${
              viewport === "mobile"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>

        <Link
          href={`/templates/${slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
        >
          <Coins className="h-3.5 w-3.5" />
          <span>Buy ${price.toFixed(2)}</span>
        </Link>
      </header>

      {/* Responsive Iframe Stage */}
      <div className="flex flex-1 items-stretch justify-center overflow-hidden bg-slate-900">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: VIEWPORT_WIDTHS[viewport],
            maxWidth: "100%",
            boxShadow: viewport === "desktop" ? "none" : "0 0 60px rgba(0,0,0,0.7)",
          }}
        >
          <iframe
            src={demoUrl}
            title={`Live demo: ${heading}`}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </div>
      </div>
    </div>
  );
}
