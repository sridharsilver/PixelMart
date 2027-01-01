"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Crown, ExternalLink, Sparkles, X } from "lucide-react";

const DEFAULT_BUNDLE_URL = "https://nowpayments.io/payment/?iid=6287953365";
const BUNDLE_PRICE = 199;

function toEmbedUrl(paymentUrl: string): string {
  try {
    const parsed = new URL(paymentUrl);
    const iid = parsed.searchParams.get("iid");
    if (iid && parsed.hostname.includes("nowpayments.io")) {
      return `https://nowpayments.io/embeds/payment-widget?iid=${encodeURIComponent(iid)}`;
    }
  } catch {
    // fallback
  }
  return paymentUrl;
}

interface BundleButtonProps {
  label?: string;
  className?: string;
}

export function BundleButton({
  label = "Get All 177 Templates — $199",
  className = "",
}: BundleButtonProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const paymentUrl = (process.env.NEXT_PUBLIC_BUNDLE_PAYMENT_URL || DEFAULT_BUNDLE_URL).trim();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Crown className="h-4 w-4 text-amber-300" />
        <span>{label}</span>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setOpen(false)}
          >
            <div
              className="glass-header relative flex w-full max-w-[410px] flex-col overflow-hidden rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    All-Access Bundle · ${BUNDLE_PRICE}
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    All 177 HTML5 Templates
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                    New Tab
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close bundle checkout modal"
                    className="rounded-lg border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="h-[696px] max-h-[84vh] w-full bg-white">
                <iframe
                  src={toEmbedUrl(paymentUrl)}
                  title="NOWPayments Checkout — All 177 Templates Bundle"
                  className="h-full w-full border-0"
                  allow="clipboard-write"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function BundleUpsellCard() {
  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl border-amber-400/25 p-5">
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-amber-400/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-3 w-3" />
          Best Value · Save 88%
        </span>
        <span className="text-xs font-medium text-slate-400 line-through">$1,768</span>
      </div>

      <h3 className="relative mt-3 text-base font-extrabold text-white">
        All 177 Templates Bundle
      </h3>
      <p className="relative mt-1 text-xs leading-relaxed text-slate-300/80">
        Unlock every template across all 20 categories in one flat payment.
      </p>

      <div className="relative mt-3 flex items-baseline gap-2">
        <span className="bg-gradient-to-r from-amber-200 to-yellow-400 bg-clip-text text-2xl font-extrabold text-transparent">
          $199
        </span>
        <span className="text-[11px] font-medium text-slate-400">one-time · ~$1.12 / template</span>
      </div>

      <BundleButton
        label="Buy All 177 — $199"
        className="relative mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-yellow-500/25 px-4 py-2.5 text-sm font-bold text-amber-100 shadow-lg transition hover:border-amber-300/60 hover:brightness-110"
      />
    </div>
  );
}
