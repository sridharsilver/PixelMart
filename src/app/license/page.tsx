import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "License & Attribution",
  description:
    "Usage terms, attribution requirements, and package license details for PixelMart templates.",
};

export default function LicensePage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          License & Attribution
        </h1>
        <div className="mt-6 space-y-5 text-sm leading-7 text-slate-300 sm:text-base">
          <p>
            Each template archive on PixelMart includes its own original{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-200">LICENSE.txt</code>{" "}
            (or attribution instructions). Please review the license file inside the ZIP before
            deploying to production.
          </p>
          <p>
            Where templates are derived from open-source or Creative Commons (such as CC BY 4.0)
            works, proper attribution to the original author must remain intact unless you hold a
            separate commercial credit-removal license.
          </p>
          <p>
            Before launching publicly with paid downloads, confirm that every archive you sell
            grants you rights to distribute or bundle it (for example, original templates, custom
            modified editions, or setup/customization services).
          </p>
        </div>
      </div>
    </article>
  );
}
