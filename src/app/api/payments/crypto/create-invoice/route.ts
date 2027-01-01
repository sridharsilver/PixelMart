import { NextResponse } from "next/server";
import { DEFAULT_PRICE, getTemplateBySlug } from "@/lib/catalog";
import { createOrder, isD1Configured } from "@/lib/d1";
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
    const email = body.email?.trim() || null;
    if (!slug) {
      return NextResponse.json({ error: "Missing template slug." }, { status: 400 });
    }

    const template = getTemplateBySlug(slug);
    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const orderId = `PM-${Date.now()}-${randomHex(4)}`;
    const invoice = await createCryptoInvoice({
      slug: template.slug,
      title: template.heading,
      amountUsd: DEFAULT_PRICE,
      orderId,
    });

    if (isD1Configured()) {
      await createOrder({
        orderId,
        slug: template.slug,
        heading: template.heading,
        email,
        amountUsd: DEFAULT_PRICE,
        provider: "crypto",
        invoiceId: invoice.invoiceId,
      });
    }

    await notifyNewOrder({
      orderId,
      heading: template.heading,
      amountUsd: DEFAULT_PRICE,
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
