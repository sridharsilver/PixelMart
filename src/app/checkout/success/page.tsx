"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react";

function SuccessContent() {
  const params = useSearchParams();
  const provider = params.get("provider");
  const slug = params.get("slug");
  const paypalOrderId = params.get("token"); // PayPal appends ?token=ORDER_ID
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
            setMessage(data.error || "Could not verify PayPal payment.");
            return;
          }
          setDownloadUrl(data.downloadUrl);
          setTemplateTitle(data.heading || slug);
          setStatus("ready");
        } catch {
          if (!active) return;
          setStatus("error");
          setMessage("Network error while verifying your PayPal payment.");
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
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Verifying your payment...</h1>
          <p className="mt-2 text-sm text-slate-600">Please wait while we prepare your ZIP file.</p>
        </div>
      )}

      {status === "ready" && downloadUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-10 shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Payment Successful!</h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you for your purchase of{" "}
            <span className="font-semibold text-slate-900">{templateTitle}</span>.
          </p>
          <a
            href={downloadUrl}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Download ZIP Archive
          </a>
          <p className="mt-4 text-xs text-slate-500">
            This signed download link stays valid for 24 hours.
          </p>
          <div className="mt-6">
            <Link href="/" className="text-sm font-semibold text-indigo-600 hover:underline">
              ← Browse more templates
            </Link>
          </div>
        </div>
      )}

      {status === "pending" && (
        <div className="rounded-2xl border border-amber-200 bg-white p-10 shadow-sm">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-500" />
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Crypto Payment Received</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{message}</p>
          <p className="mt-3 text-xs text-slate-500">Order Reference: {cryptoOrderId}</p>
          <div className="mt-7">
            <Link
              href={slug ? `/templates/${slug}` : "/"}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Back to Template
            </Link>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="rounded-2xl border border-rose-200 bg-white p-10 shadow-sm">
          <XCircle className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Verification Issue</h1>
          <p className="mt-2 text-sm text-slate-600">{message}</p>
          <div className="mt-7">
            <Link
              href="/"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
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
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
