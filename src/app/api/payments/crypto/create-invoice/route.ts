import { NextResponse } from "next/server";
import { getTemplateBySlug } from "@/lib/catalog";
import { createOrder, getPricingSettings, isD1Configured } from "@/lib/d1";
import { createCryptoInvoice, isNowPaymentsConfigured } from "@/lib/nowpayments";
import { notifyNewOrder } from "@/lib/telegram";

export const runtime = "edge";

function randomHex(byteLength = 4): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: Request) {
  try {
    if (!isNowPaymentsConfigured()) {
      return NextResponse.json(
        {
          error:
            "NOWPayments Crypto gateway is not configured yet. Add NOWPAYMENTS_API_KEY and NOWPAYMENTS_IPN_SECRET in your environment variables to enable USDT/BTC/ETH checkout.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { slug?: string; email?: string };
    const slug = body.slug?.trim();
    const email = (body.email || "").trim().toLowerCase();
    if (!slug) {
      return NextResponse.json({ error: "Missing template slug." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address for order tracking." },
        { status: 400 }
      );
    }

    const isBundle = slug === "all-177-bundle";
    let heading = "All 177 HTML5 Templates Bundle";
    if (!isBundle) {
      const template = getTemplateBySlug(slug);
      if (!template) {
        return NextResponse.json({ error: "Template not found." }, { status: 404 });
      }
      heading = template.heading;
    }

    const pricing = await getPricingSettings();
    const amountUsd = isBundle ? pricing.bundlePrice : pricing.singlePrice;

    const orderId = `PM-${Date.now()}-${randomHex(4)}`;
    const invoice = await createCryptoInvoice({
      slug,
      title: heading,
      amountUsd,
      orderId,
    });

    if (isD1Configured()) {
      await createOrder({
        orderId,
        slug,
        heading,
        email,
        amountUsd,
        provider: "crypto",
        invoiceId: invoice.invoiceId,
      });
    }

    await notifyNewOrder({
      orderId,
      heading,
      amountUsd,
      email,
    });

    return NextResponse.json({
      orderId,
      invoiceId: invoice.invoiceId,
      invoiceUrl: invoice.invoiceUrl,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Unknown error";
    console.error("NOWPayments create-invoice error:", detail);
    return NextResponse.json(
      { error: `Unable to create Crypto invoice: ${detail.slice(0, 220)}` },
      { status: 500 }
    );
  }
}
