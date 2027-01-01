"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api") ||
      pathname.startsWith("/checkout")
    ) {
      return;
    }
    if (lastTrackedRef.current === pathname) return;
    lastTrackedRef.current = pathname;

    let eventType: "pageview" | "demo_view" = "pageview";
    let slug: string | undefined;

    if (pathname.startsWith("/demo/")) {
      eventType = "demo_view";
      slug = pathname.replace("/demo/", "").split("/")[0] || undefined;
    } else if (pathname.startsWith("/templates/")) {
      slug = pathname.replace("/templates/", "").split("/")[0] || undefined;
    }

    const payload = JSON.stringify({
      path: pathname,
      eventType,
      slug,
      referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/track", blob);
      } else {
        void fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Never break user navigation for analytics
    }
  }, [pathname]);

  return null;
}
