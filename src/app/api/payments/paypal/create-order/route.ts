import { NextResponse } from "next/server";
import { DEFAULT_PRICE, getTemplateBySlug } from "@/lib/catalog";
import { createPayPalOrder, isPayPalConfigured } from "@/lib/paypal";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    if (!isPayPalConfigured()) {
      return NextResponse.json(
        {
          error:
            "PayPal is not configured yet. Add PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env.local to enable live/sandbox checkout.",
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

    // Server-authoritative price (never trust client-submitted amounts)
    const order = await createPayPalOrder({
      slug: template.slug,
      title: template.heading,
      amountUsd: DEFAULT_PRICE.toFixed(2),
    });

    return NextResponse.json({ id: order.id, approveUrl: order.approveUrl });
  } catch (err) {
    console.error("PayPal create-order error:", err);
    return NextResponse.json(
      { error: "Unable to create PayPal order. Please try again." },
      { status: 500 }
    );
  }
}
