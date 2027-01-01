"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react";

function SuccessContent() {
  const params = useSearchParams();
  const provider = params.get("provider");
  const slug = params.get("slug");
  const paypalOrderId = params.get("token");
  const cryptoOrderId = params.get("orderId");

  const [status, setStatus] = useState<"loading" | "ready" | "pending" | "error">("loading");
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [templateTitle, setTemplateTitle] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    let active = true;

    async function verifyOrder() {
      if (provider === "paypal" && paypalOrderId && slug) {
        try {
          const res = await fetch("/api/payments/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: paypalOrderId, slug }),
          });
          const data = await res.json();
          if (!active) return;
          if (!res.ok) {
            setStatus("error");
            setMessage(data.error || "Could not verify payment.");
            return;
          }
          setDownloadUrl(data.downloadUrl);
          setTemplateTitle(data.heading || slug);
          setStatus("ready");
        } catch {
          if (!active) return;
          setStatus("error");
          setMessage("Network error while verifying your payment.");
        }
        return;
      }

      if (provider === "crypto" && slug && cryptoOrderId) {
        setStatus("pending");
        setTemplateTitle(slug);
        setMessage(
          "Your crypto payment invoice has been submitted. Once NOWPayments confirms the transaction on-chain, your webhook will finalize the order and issue your download link."
        );
        return;
      }

      setStatus("error");
      setMessage("Missing order details. Please return to the template page and try again.");
    }

    verifyOrder();
    return () => {
      active = false;
    };
  }, [provider, slug, paypalOrderId, cryptoOrderId]);

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      {status === "loading" && (
        <div className="glass-panel rounded-3xl p-10">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-300" />
          <h1 className="mt-5 text-2xl font-bold text-white">Verifying your payment...</h1>
          <p className="mt-2 text-sm text-slate-300">Please wait while we prepare your ZIP file.</p>
        </div>
      )}

      {status === "ready" && downloadUrl && (
        <div className="glass-panel rounded-3xl border-emerald-400/30 p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h1 className="mt-5 text-2xl font-bold text-white">Payment Successful!</h1>
          <p className="mt-2 text-sm text-slate-300">
            Thank you for your purchase of{" "}
            <span className="font-semibold text-white">{templateTitle}</span>.
          </p>
          <a
            href={downloadUrl}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
          >
            <Download className="h-4 w-4" />
            Download ZIP Archive
          </a>
          <p className="mt-4 text-xs text-slate-400">
            This signed download link stays valid for 24 hours.
          </p>
          <div className="mt-6">
            <Link href="/" className="text-sm font-semibold text-cyan-300 hover:underline">
              ← Browse more templates
            </Link>
          </div>
        </div>
      )}

      {status === "pending" && (
        <div className="glass-panel rounded-3xl border-amber-400/30 p-10">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-400" />
          <h1 className="mt-5 text-2xl font-bold text-white">Crypto Payment Submitted</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{message}</p>
          <p className="mt-3 text-xs text-slate-400">Order Reference: {cryptoOrderId}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/orders?orderId=${encodeURIComponent(cryptoOrderId || "")}`}
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
            >
              Track Order Status
            </Link>
            <Link
              href={slug ? `/templates/${slug}` : "/"}
              className="glass-pill rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Back to Template
            </Link>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="glass-panel rounded-3xl border-rose-400/30 p-10">
          <XCircle className="mx-auto h-12 w-12 text-rose-400" />
          <h1 className="mt-5 text-2xl font-bold text-white">Verification Issue</h1>
          <p className="mt-2 text-sm text-slate-300">{message}</p>
          <div className="mt-7">
            <Link
              href="/"
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
            >
              Return Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-300" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
