"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

interface ShareButtonsProps {
  url: string;
  title: string;
  imageUrl?: string;
}

export function ShareButtons({ url, title, imageUrl }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedMedia = imageUrl ? encodeURIComponent(imageUrl) : "";

  const links = [
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      className: "hover:border-white/35 hover:bg-white/15 hover:text-white",
    },
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`,
      className: "hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200",
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      className: "hover:border-sky-400/50 hover:bg-sky-500/15 hover:text-sky-200",
    },
    {
      name: "Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}${
        encodedMedia ? `&media=${encodedMedia}` : ""
      }&description=${encodedTitle}`,
      className: "hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200",
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Share2 className="h-3.5 w-3.5 text-cyan-300" />
          Share this template
        </span>
        {canNativeShare && (
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="text-[11px] font-semibold text-cyan-300 hover:underline"
          >
            Share
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {links.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`glass-pill rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition ${item.className}`}
          >
            {item.name}
          </a>
        ))}

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="glass-pill inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-indigo-400/50 hover:bg-indigo-500/15 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-300" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3 w-3" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
