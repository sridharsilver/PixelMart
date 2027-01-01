"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Crown, ExternalLink, Loader2, Sparkles, X } from "lucide-react";
import { formatBundlePrice, usePricing } from "@/components/PricingProvider";

const DEFAULT_BUNDLE_URL = "https://nowpayments.io/payment/?iid=6287953365";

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

export function BundleButton({ label, className = "" }: BundleButtonProps) {
  const { bundlePrice } = usePricing();
  const [openUrl, setOpenUrl] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const fallbackUrl = (process.env.NEXT_PUBLIC_BUNDLE_PAYMENT_URL || DEFAULT_BUNDLE_URL).trim();
  const priceStr = formatBundlePrice(bundlePrice);
  const displayLabel = label
    ? label.replace("$199", `$${priceStr}`)
    : `Get All 177 Templates — $${priceStr}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!openUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenUrl(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openUrl]);

  const handleOpenBundle = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments/crypto/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "all-177-bundle" }),
      });
      const data = (await res.json()) as { invoiceUrl?: string; orderId?: string };
      if (res.ok && data.invoiceUrl) {
        setActiveOrderId(data.orderId || null);
        setOpenUrl(data.invoiceUrl);
        return;
      }
    } catch {
      // Fall back to static payment link
    } finally {
      setLoading(false);
    }
    setActiveOrderId(null);
    setOpenUrl(fallbackUrl);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleOpenBundle()}
        disabled={loading}
        className={className}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
        ) : (
          <Crown className="h-4 w-4 text-amber-300" />
        )}
        <span>{displayLabel}</span>
      </button>

      {mounted &&
        openUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setOpenUrl(null)}
          >
            <div
              className="glass-header relative flex w-full max-w-[410px] flex-col overflow-hidden rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    All-Access Bundle · ${priceStr}
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    All 177 HTML5 Templates
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={openUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                    New Tab
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpenUrl(null)}
                    aria-label="Close bundle checkout modal"
                    className="rounded-lg border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {activeOrderId && (
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-amber-500/10 px-5 py-2 text-[11px]">
                  <span className="truncate text-slate-200">
                    Order: <code className="font-semibold text-amber-300">{activeOrderId}</code>
                  </span>
                  <Link
                    href={`/orders?orderId=${encodeURIComponent(activeOrderId)}`}
                    onClick={() => setOpenUrl(null)}
                    className="shrink-0 font-semibold text-emerald-300 hover:underline"
                  >
                    Track Status →
                  </Link>
                </div>
              )}

              <div className="h-[696px] max-h-[84vh] w-full bg-white">
                <iframe
                  src={toEmbedUrl(openUrl)}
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
  const { singlePrice, bundlePrice } = usePricing();
  const fullValue = Math.round(singlePrice * 177);
  const savePct = Math.max(0, Math.min(99, Math.round((1 - bundlePrice / fullValue) * 100)));
  const perTemplate = (bundlePrice / 177).toFixed(2);
  const priceStr = formatBundlePrice(bundlePrice);

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl border-amber-400/25 p-5">
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-amber-400/15 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          <Sparkles className="h-3 w-3" />
          Best Value · Save {savePct}%
        </span>
        <span className="text-xs font-medium text-slate-400 line-through">
          ${fullValue.toLocaleString("en-US")}
        </span>
      </div>

      <h3 className="relative mt-3 text-base font-extrabold text-white">
        All 177 Templates Bundle
      </h3>
      <p className="relative mt-1 text-xs leading-relaxed text-slate-300/80">
        Unlock every template across all 20 categories in one flat payment.
      </p>

      <div className="relative mt-3 flex items-baseline gap-2">
        <span className="bg-gradient-to-r from-amber-200 to-yellow-400 bg-clip-text text-2xl font-extrabold text-transparent">
          ${priceStr}
        </span>
        <span className="text-[11px] font-medium text-slate-400">
          one-time · ~${perTemplate} / template
        </span>
      </div>

      <BundleButton
        label={`Buy All 177 — $${priceStr}`}
        className="relative mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-yellow-500/25 px-4 py-2.5 text-sm font-bold text-amber-100 shadow-lg transition hover:border-amber-300/60 hover:brightness-110 disabled:opacity-60"
      />
    </div>
  );
}
