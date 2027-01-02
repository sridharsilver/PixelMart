import type { Metadata } from "next";
import { LiveSinglePrice } from "@/components/PricingProvider";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "PixelMart terms of service covering digital downloads, payments, and refunds.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Terms of Service</h1>
        <div className="mt-6 space-y-5 text-sm leading-7 text-slate-300 sm:text-base">
          <p>
            All items listed on PixelMart are digital downloadable archives priced at <LiveSinglePrice /> USD
            unless otherwise stated.
          </p>
          <p>
            Payments are processed securely via NOWPayments (cryptocurrency). Download links are
            generated upon verified payment and remain valid for 24 hours.
          </p>
          <p>
            Because digital goods cannot be returned once downloaded, refunds are evaluated on a
            case-by-case basis if a file is corrupted or materially differs from its description.
          </p>
        </div>
      </div>
    </article>
  );
}
