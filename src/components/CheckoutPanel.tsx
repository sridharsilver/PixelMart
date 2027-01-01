"use client";

import { useState } from "react";
import { CheckCircle2, Coins, ExternalLink, Loader2, Lock, ShieldCheck } from "lucide-react";

interface CheckoutPanelProps {
  slug: string;
  heading: string;
  price: number;
  sizeLabel: string;
  liveDemoUrl?: string | null;
}

export function CheckoutPanel({ slug, heading, price, sizeLabel, liveDemoUrl }: CheckoutPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCrypto = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/payments/crypto/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to start Crypto checkout.");
      }
      if (data.invoiceUrl) {
        window.location.href = data.invoiceUrl;
        return;
      }
      throw new Error("Crypto invoice link was not returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Single Template Package
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">${price.toFixed(2)}</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          One-time fee
        </span>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {heading} · Archive size: {sizeLabel}
      </p>

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={handleCrypto}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Coins className="h-4 w-4" />
          )}
          Pay ${price.toFixed(2)} with Crypto (USDT/BTC/ETH)
        </button>

        {liveDemoUrl && (
          <a
            href={liveDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-400 hover:text-indigo-600"
          >
            <ExternalLink className="h-4 w-4" />
            Live Demo Preview
          </a>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          {error}
        </div>
      )}

      <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
        <li className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          Instant ZIP archive download after confirmation
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-500" />
          Time-limited signed download link (24 hours)
        </li>
        <li className="flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0 text-slate-400" />
          NOWPayments encrypted checkout (300+ coins)
        </li>
      </ul>
    </div>
  );
}
