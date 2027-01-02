"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Download, Loader2, Search, XCircle } from "lucide-react";

interface PublicOrder {
  orderId: string;
  slug: string;
  heading: string;
  amountUsd: number;
  status: "pending" | "paid" | "failed";
  paymentId: string | null;
  createdAt: string;
  downloadUrl: string | null;
}

function OrdersContent() {
  const params = useSearchParams();
  const initialQuery = params.get("orderId") || params.get("email") || "";

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<PublicOrder[] | null>(null);

  const runLookup = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Enter your Order ID (e.g. PM-...) or email address.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to search orders.");
      }
      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while checking orders.");
      setOrders(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      runLookup(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(query);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-6 sm:p-10">
        <span className="glass-pill inline-block rounded-full px-3 py-1 text-xs font-semibold text-cyan-200">
          Order Tracking
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
          Track Your Purchase
        </h1>
        <p className="mt-2 text-sm text-slate-300/85">
          Enter your <span className="font-semibold text-white">Order ID</span> (starts with{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-200">PM-</code>) or the{" "}
          <span className="font-semibold text-white">email address</span> used at checkout to check
          payment status and download your ZIP archive.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="PM-1798... or you@example.com"
              className="glass-input w-full rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Check Status
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
            {error}
          </div>
        )}

        {orders !== null && orders.length === 0 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-base font-semibold text-white">No matching orders found</p>
            <p className="mt-1 text-xs text-slate-400">
              Double-check your Order ID or email address and try again.
            </p>
          </div>
        )}

        {orders && orders.length > 0 && (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={order.slug === "all-177-bundle" ? "/" : `/templates/${order.slug}`}
                      className="text-base font-bold text-white transition hover:text-cyan-300"
                    >
                      {order.heading}
                    </Link>
                    <p className="mt-1 text-xs text-slate-400">
                      Order ID:{" "}
                      <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">
                        {order.orderId}
                      </code>{" "}
                      · ${Number(order.amountUsd).toFixed(2)}
                    </p>
                  </div>

                  {order.status === "paid" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Paid
                    </span>
                  )}
                  {order.status === "pending" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                      <Clock className="h-3.5 w-3.5" />
                      Awaiting Confirmation
                    </span>
                  )}
                  {order.status === "failed" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300">
                      <XCircle className="h-3.5 w-3.5" />
                      Failed / Expired
                    </span>
                  )}
                </div>

                {order.downloadUrl && (
                  <div className="mt-4">
                    <a
                      href={order.downloadUrl}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
                    >
                      <Download className="h-4 w-4" />
                      Download ZIP Archive
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-cyan-300" />
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
