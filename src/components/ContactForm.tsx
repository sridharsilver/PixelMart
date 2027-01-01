"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderId, setOrderId] = useState("");
  const [topic, setTopic] = useState("Order / Download Help");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please enter at least 10 characters in your message.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          orderId: orderId.trim() || undefined,
          topic,
          message: message.trim(),
          website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to send your message.");
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setOrderId("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="glass-panel rounded-3xl p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-white">Message Sent!</h2>
        <p className="mt-2 text-sm text-slate-300">
          Thanks for reaching out. We received your message and will reply to your email shortly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="glass-pill mt-6 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="glass-panel space-y-4 rounded-3xl p-6 sm:p-8">
      {/* Hidden honeypot field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-slate-300">Your Name *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Kumar"
            className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400/50"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-slate-300">Your Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400/50"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-slate-300">Topic</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-400/50"
          >
            <option value="Order / Download Help" className="bg-slate-900">
              Order / Download Help
            </option>
            <option value="Pre-sale Question" className="bg-slate-900">
              Pre-sale Question
            </option>
            <option value="All 177 Bundle" className="bg-slate-900">
              All 177 Bundle
            </option>
            <option value="Other" className="bg-slate-900">
              Other
            </option>
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium text-slate-300">Order ID (optional)</span>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="PM-..."
            className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400/50"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-medium text-slate-300">Message *</span>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you?"
          className="glass-input mt-1.5 w-full resize-y rounded-xl px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400/50"
        />
      </label>

      {error && (
        <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        <span>{loading ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
