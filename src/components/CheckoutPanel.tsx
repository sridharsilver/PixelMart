"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CheckCircle2, Coins, ExternalLink, Loader2, Lock, ShieldCheck, X } from "lucide-react";
import { usePricing } from "@/components/PricingProvider";

interface CheckoutPanelProps {
  slug: string;
  heading: string;
  price: number;
  sizeLabel: string;
  liveDemoUrl?: string | null;
}

function toEmbedUrl(paymentUrl: string): string {
  try {
    const parsed = new URL(paymentUrl);
    const iid = parsed.searchParams.get("iid");
    if (iid && parsed.hostname.includes("nowpayments.io")) {
      return `https://nowpayments.io/embeds/payment-widget?iid=${encodeURIComponent(iid)}`;
    }
  } catch {
    // Fallback to raw URL
  }
  return paymentUrl;
}

export function CheckoutPanel({
  slug,
  heading,
  price: initialPrice,
  sizeLabel,
  liveDemoUrl,
}: CheckoutPanelProps) {
  const { singlePrice } = usePricing();
  const price = Number.isFinite(singlePrice) ? singlePrice : initialPrice;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentModalUrl, setPaymentModalUrl] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!paymentModalUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPaymentModalUrl(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [paymentModalUrl]);

  const handleCrypto = async () => {
    setError(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address so you can track & download your order anytime.");
      return;
    }

    const staticOverrideUrl = (process.env.NEXT_PUBLIC_CRYPTO_PAYMENT_URL || "").trim();
    if (staticOverrideUrl) {
      setActiveOrderId(null);
      setPaymentModalUrl(staticOverrideUrl);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/crypto/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, email: trimmedEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to start Crypto checkout.");
      }
      if (data.invoiceUrl) {
        setActiveOrderId(data.orderId || null);
        setPaymentModalUrl(data.invoiceUrl);
        setLoading(false);
        return;
      }
      throw new Error("Crypto invoice link was not returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment error occurred.");
      setLoading(false);
    }
  };

  return (
    <>
      <div className="glass-panel rounded-3xl p-6 sm:p-7">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
              Single Template Package
            </p>
            <p className="mt-1.5 bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-4xl font-extrabold text-transparent">
              ${price.toFixed(2)}
            </p>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            One-time fee
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-300/80">
          {heading} · Archive size: <span className="text-white">{sizeLabel}</span>
        </p>

        <div className="mt-6 space-y-3">
          <div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Your email (required for order tracking) *"
              className={`glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-400 ${
                error && error.toLowerCase().includes("email")
                  ? "border-amber-400/70 ring-1 ring-amber-400/50"
                  : ""
              }`}
            />
            {error && error.toLowerCase().includes("email") && (
              <p className="mt-1.5 text-[11px] leading-snug text-amber-300">
                {error}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCrypto}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Coins className="h-4 w-4" />
            )}
            Pay ${price.toFixed(2)} with Crypto
          </button>

          {/* Supported Crypto Coin Badges (matches enabled NOWPayments currencies) */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 py-0.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <svg className="h-3.5 w-3.5" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#F7931A" />
                <text x="16" y="21.5" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700" fontFamily="system-ui, sans-serif">₿</text>
              </svg>
              BTC
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <svg className="h-3.5 w-3.5" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#627EEA" />
                <polygon points="16,5 23,16.5 16,20.5 9,16.5" fill="#fff" fillOpacity="0.92" />
                <polygon points="16,22 23,18 16,27 9,18" fill="#fff" fillOpacity="0.72" />
              </svg>
              ETH
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <svg className="h-3.5 w-3.5" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
                <polygon points="16,7 20,11 16,15 12,11" fill="#fff" />
                <polygon points="10,13 13,16 10,19 7,16" fill="#fff" />
                <polygon points="22,13 25,16 22,19 19,16" fill="#fff" />
                <polygon points="16,17 20,21 16,25 12,21" fill="#fff" />
              </svg>
              BNB
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <svg className="h-3.5 w-3.5" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#26A17B" />
                <text x="16" y="21.5" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700" fontFamily="system-ui, sans-serif">₮</text>
              </svg>
              USDT
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200">
              <svg className="h-3.5 w-3.5" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" fill="#2775CA" />
                <text x="16" y="21.5" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">$</text>
              </svg>
              USDC
            </span>
          </div>

          {liveDemoUrl && (
            <a
              href={liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition hover:border-cyan-400/60 hover:bg-white/15"
            >
              <ExternalLink className="h-4 w-4 text-cyan-300" />
              Live Demo Preview
            </a>
          )}
        </div>

        {error && !error.toLowerCase().includes("email") && (
          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
            {error}
          </div>
        )}

        <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-xs text-slate-300">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            Instant ZIP archive download after confirmation
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-300" />
            Track status anytime on the Orders page
          </li>
          <li className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-indigo-300" />
            NOWPayments encrypted crypto checkout
          </li>
        </ul>
      </div>

      {/* Render modal via Portal directly on document.body so it always sits above Header/z-index contexts */}
      {mounted &&
        paymentModalUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setPaymentModalUrl(null)}
          >
            <div
              className="glass-header relative flex w-full max-w-[410px] flex-col overflow-hidden rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Crypto Checkout · ${price.toFixed(2)}
                  </p>
                  <p className="truncate text-sm font-bold text-white">{heading}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={paymentModalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:text-white"
                  >
                    <ExternalLink className="h-3 w-3" />
                    New Tab
                  </a>
                  <button
                    type="button"
                    onClick={() => setPaymentModalUrl(null)}
                    aria-label="Close payment modal"
                    className="rounded-lg border border-white/15 bg-white/10 p-1.5 text-slate-200 transition hover:bg-white/20 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {activeOrderId && (
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-indigo-500/10 px-5 py-2 text-[11px]">
                  <span className="truncate text-slate-200">
                    Order: <code className="font-semibold text-cyan-300">{activeOrderId}</code>
                  </span>
                  <Link
                    href={`/orders?orderId=${encodeURIComponent(activeOrderId)}`}
                    onClick={() => setPaymentModalUrl(null)}
                    className="shrink-0 font-semibold text-emerald-300 hover:underline"
                  >
                    Track Status →
                  </Link>
                </div>
              )}

              <div className="h-[696px] max-h-[80vh] w-full bg-white">
                <iframe
                  src={toEmbedUrl(paymentModalUrl)}
                  title={`NOWPayments Checkout — ${heading}`}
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
