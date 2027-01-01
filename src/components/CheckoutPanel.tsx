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

export function CheckoutPanel({
  slug,
  heading,
  price,
  sizeLabel,
  liveDemoUrl,
}: CheckoutPanelProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCrypto = async () => {
    setError(null);
    const directPaymentUrl = (
      process.env.NEXT_PUBLIC_CRYPTO_PAYMENT_URL ||
      "https://nowpayments.io/payment/?iid=5239509745"
    ).trim();
    if (directPaymentUrl) {
      window.open(directPaymentUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/crypto/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, email: email.trim() || undefined }),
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
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email for order tracking (optional)"
          className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-400"
        />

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

      {error && (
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
          Time-limited signed download link (24 hours)
        </li>
        <li className="flex items-center gap-2.5">
          <Lock className="h-4 w-4 shrink-0 text-indigo-300" />
          NOWPayments encrypted checkout (300+ coins)
        </li>
      </ul>
    </div>
  );
}
