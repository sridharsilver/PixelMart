import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How PixelMart handles payment metadata, downloads, and customer privacy.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Privacy Policy</h1>
        <div className="mt-6 space-y-5 text-sm leading-7 text-slate-300 sm:text-base">
          <p>
            PixelMart does not store cryptocurrency wallet private keys or payment credentials. All
            payments are completed directly on NOWPayments hosted checkout pages.
          </p>
          <p>
            We use temporary signed download tokens strictly to verify purchase status and deliver
            the requested ZIP archive securely.
          </p>
        </div>
      </div>
    </article>
  );
}
