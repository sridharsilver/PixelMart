import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, ShieldCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Support",
  description:
    "Need help with a PixelMart template order, crypto payment, or ZIP download? Contact our support team directly.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-cyan-300">
          Fast Support
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Contact PixelMart
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300/85">
          Questions about a template, crypto checkout, or your ZIP download? Send us a message and
          we&apos;ll reply by email as quickly as possible.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <Mail className="h-5 w-5 text-cyan-300" />
          <h2 className="mt-3 text-sm font-bold text-white">Email Support</h2>
          <a
            href="mailto:support@pixelmart.download"
            className="mt-1 block break-all text-xs text-cyan-300 hover:underline"
          >
            support@pixelmart.download
          </a>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <Clock className="h-5 w-5 text-indigo-300" />
          <h2 className="mt-3 text-sm font-bold text-white">Response Time</h2>
          <p className="mt-1 text-xs text-slate-300/85">Typically within 24 hours.</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <ShieldCheck className="h-5 w-5 text-emerald-300" />
          <h2 className="mt-3 text-sm font-bold text-white">Order Tracking</h2>
          <p className="mt-1 text-xs text-slate-300/85">
            Already paid?{" "}
            <Link href="/orders" className="text-emerald-300 hover:underline">
              Track your order here →
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
