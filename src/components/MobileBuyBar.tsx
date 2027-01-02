"use client";

import { Coins, ExternalLink } from "lucide-react";
import { usePricing } from "@/components/PricingProvider";

interface MobileBuyBarProps {
  initialPrice: number;
  liveDemoUrl?: string | null;
}

export function MobileBuyBar({ initialPrice, liveDemoUrl }: MobileBuyBarProps) {
  const { singlePrice } = usePricing();
  const price = Number.isFinite(singlePrice) ? singlePrice : initialPrice;

  const handleJumpToCheckout = () => {
    const el = document.getElementById("checkout-box");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const emailInput = el.querySelector<HTMLInputElement>('input[type="email"]');
      if (emailInput) {
        setTimeout(() => emailInput.focus({ preventScroll: true }), 420);
      }
    }
  };

  return (
    <div className="glass-header fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 px-3 pb-[calc(env(safe-area-inset-bottom)+0.55rem)] pt-2.5 lg:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-2.5">
        {liveDemoUrl && (
          <a
            href={liveDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Live Demo Preview"
            className="glass-pill flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white transition active:scale-95"
          >
            <ExternalLink className="h-4 w-4 text-cyan-300" />
            <span>Demo</span>
          </a>
        )}
        <button
          type="button"
          onClick={handleJumpToCheckout}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 transition active:scale-[0.98]"
        >
          <Coins className="h-4 w-4" />
          <span>Pay ${price.toFixed(2)} with Crypto</span>
        </button>
      </div>
    </div>
  );
}
