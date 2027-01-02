"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Coins, Laptop, Monitor, Smartphone, Tablet } from "lucide-react";
import { usePricing } from "@/components/PricingProvider";

interface DemoViewerProps {
  slug: string;
  heading: string;
  price: number;
  demoUrl: string;
}

type ViewportMode = "desktop" | "laptop" | "tablet" | "mobile";

export function DemoViewer({ slug, heading, price: initialPrice, demoUrl }: DemoViewerProps) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const { singlePrice } = usePricing();
  const displayPrice = Number.isFinite(singlePrice) ? singlePrice : initialPrice;

  const iframeEl = (
    <iframe
      src={demoUrl}
      title={`Live demo: ${heading}`}
      className="h-full w-full border-0 bg-white"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
    />
  );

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
            title="Desktop (Full Width)"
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
            onClick={() => setViewport("laptop")}
            title="Laptop Frame (1280px)"
            aria-label="Laptop frame view"
            className={`rounded-lg p-1.5 transition ${
              viewport === "laptop"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Laptop className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport("tablet")}
            title="Tablet Frame (768px)"
            aria-label="Tablet frame view"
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
            title="Phone Frame (390px)"
            aria-label="Mobile frame view"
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
          <span>Buy ${displayPrice.toFixed(2)}</span>
        </Link>
      </header>

      {/* Responsive Iframe Stage */}
      {viewport === "desktop" ? (
        <div className="flex flex-1 overflow-hidden bg-white">{iframeEl}</div>
      ) : (
        <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.22),_transparent_60%),radial-gradient(ellipse_at_bottom_right,_rgba(6,182,212,0.16),_transparent_55%),#060a18] p-4 sm:p-6">
          {/* Laptop Frame */}
          {viewport === "laptop" && (
            <div className="flex h-full max-h-[820px] w-full max-w-[1280px] flex-col items-center justify-center">
              <div className="relative flex w-full flex-1 flex-col overflow-hidden rounded-t-2xl border-[10px] border-b-[12px] border-slate-800 bg-slate-900 shadow-[0_30px_90px_rgba(0,0,0,0.75)] ring-1 ring-white/15">
                {/* Webcam dot */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-slate-600"
                />
                <div className="h-full w-full overflow-hidden rounded-t-lg bg-white">
                  {iframeEl}
                </div>
              </div>
              {/* Metallic base / hinge */}
              <div className="relative h-3.5 w-[106%] max-w-[1360px] rounded-b-2xl bg-gradient-to-b from-slate-300 via-slate-400 to-slate-600 shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
                <div className="mx-auto h-1.5 w-28 rounded-b-lg bg-slate-500/70" />
              </div>
            </div>
          )}

          {/* Tablet Frame */}
          {viewport === "tablet" && (
            <div className="relative flex h-full max-h-[960px] w-[796px] max-w-full flex-col overflow-hidden rounded-[2.2rem] border-[14px] border-slate-800 bg-slate-900 shadow-[0_30px_90px_rgba(0,0,0,0.75)] ring-1 ring-white/15">
              {/* Top camera dot */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[-10px] z-10 h-2 w-2 -translate-x-1/2 rounded-full bg-slate-600"
              />
              <div className="h-full w-full overflow-hidden rounded-[1.35rem] bg-white">
                {iframeEl}
              </div>
            </div>
          )}

          {/* Phone Frame */}
          {viewport === "mobile" && (
            <div className="relative flex h-full max-h-[820px] w-[414px] max-w-full flex-col overflow-hidden rounded-[3rem] border-[12px] border-slate-800 bg-slate-900 shadow-[0_30px_90px_rgba(0,0,0,0.8)] ring-1 ring-white/20">
              {/* Dynamic Island Notch */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative flex h-6 shrink-0 items-center justify-center bg-white pt-1"
              >
                <span className="h-4 w-24 rounded-full bg-slate-950 shadow-inner" />
              </div>
              <div className="flex-1 overflow-hidden bg-white">{iframeEl}</div>
              {/* Home Indicator */}
              <div
                aria-hidden="true"
                className="pointer-events-none flex h-4 shrink-0 items-center justify-center bg-white"
              >
                <span className="h-1 w-28 rounded-full bg-slate-900/75" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
