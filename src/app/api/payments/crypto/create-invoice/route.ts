import crypto from "crypto";
import { NextResponse } from "next/server";
import { DEFAULT_PRICE, getTemplateBySlug } from "@/lib/catalog";
import { createCryptoInvoice, isNowPaymentsConfigured } from "@/lib/nowpayments";

export async function POST(req: Request) {
  try {
    if (!isNowPaymentsConfigured()) {
      return NextResponse.json(
        {
          error:
            "NOWPayments Crypto gateway is not configured yet. Add NOWPAYMENTS_API_KEY and NOWPAYMENTS_IPN_SECRET in .env.local to enable USDT/BTC/ETH checkout.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { slug?: string };
    const slug = body.slug?.trim();
    if (!slug) {
      return NextResponse.json({ error: "Missing template slug." }, { status: 400 });
    }

    const template = getTemplateBySlug(slug);
    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const orderId = `PM-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const invoice = await createCryptoInvoice({
      slug: template.slug,
      title: template.heading,
      amountUsd: DEFAULT_PRICE,
      orderId,
    });

    // TODO: Persist { orderId, invoiceId: invoice.invoiceId, slug, status: "pending" } in Supabase/DB
    return NextResponse.json({
      orderId,
      invoiceId: invoice.invoiceId,
      invoiceUrl: invoice.invoiceUrl,
    });
  } catch (err) {
    console.error("NOWPayments create-invoice error:", err);
    return NextResponse.json(
      { error: "Unable to create Crypto invoice. Please try again." },
      { status: 500 }
    );
  }
}
