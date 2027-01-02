"use client";

import { useEffect } from "react";

export function ScrollbarReveal() {
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const root = document.documentElement;

    const onScroll = () => {
      root.classList.add("is-scrolling");
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        root.classList.remove("is-scrolling");
      }, 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timeoutId) clearTimeout(timeoutId);
      root.classList.remove("is-scrolling");
    };
  }, []);

  return null;
}
