"use client";

import { createContext, useContext, useEffect, useState } from "react";

interface PricingContextValue {
  singlePrice: number;
  bundlePrice: number;
}

const DEFAULT_VALUE: PricingContextValue = {
  singlePrice: 9.99,
  bundlePrice: 199,
};

const PricingContext = createContext<PricingContextValue>(DEFAULT_VALUE);

export function PricingProvider({ children }: { children: React.ReactNode }) {
  const [pricing, setPricing] = useState<PricingContextValue>(DEFAULT_VALUE);

  useEffect(() => {
    let active = true;
    fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { singlePrice?: number; bundlePrice?: number } | null) => {
        if (!active || !data) return;
        const singlePrice = Number(data.singlePrice);
        const bundlePrice = Number(data.bundlePrice);
        if (Number.isFinite(singlePrice) && Number.isFinite(bundlePrice)) {
          setPricing({ singlePrice, bundlePrice });
        }
      })
      .catch(() => {
        // Keep defaults on error
      });
    return () => {
      active = false;
    };
  }, []);

  return <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>;
}

export function usePricing(): PricingContextValue {
  return useContext(PricingContext);
}

export function formatBundlePrice(price: number): string {
  return Number.isInteger(price) ? String(price) : price.toFixed(2);
}

export function LiveSinglePrice() {
  const { singlePrice } = usePricing();
  return <>${singlePrice.toFixed(2)}</>;
}

export function LiveBundlePrice() {
  const { bundlePrice } = usePricing();
  return <>${formatBundlePrice(bundlePrice)}</>;
}
