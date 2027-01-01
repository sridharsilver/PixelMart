import { NextResponse } from "next/server";
import { DEFAULT_PRICE, getTemplateBySlug } from "@/lib/catalog";
import { capturePayPalOrder, isPayPalConfigured } from "@/lib/paypal";
import { createDownloadToken } from "@/lib/tokens";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    if (!isPayPalConfigured()) {
      return NextResponse.json(
        { error: "PayPal credentials are not configured." },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { orderId?: string; slug?: string };
    const orderId = body.orderId?.trim();
    const slug = body.slug?.trim();
    if (!orderId || !slug) {
      return NextResponse.json({ error: "Missing orderId or slug." }, { status: 400 });
    }

    const template = getTemplateBySlug(slug);
    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const capture = await capturePayPalOrder(orderId);
    if (capture.status !== "COMPLETED") {
      return NextResponse.json(
        { error: `Payment not completed (status: ${capture.status}).` },
        { status: 402 }
      );
    }

    if (capture.referenceId && capture.referenceId !== slug) {
      return NextResponse.json({ error: "Order does not match template." }, { status: 400 });
    }

    const paidAmount = Number(capture.amountValue || "0");
    if (capture.currencyCode !== "USD" || paidAmount + 0.001 < DEFAULT_PRICE) {
      return NextResponse.json({ error: "Captured amount mismatch." }, { status: 402 });
    }

    const token = await createDownloadToken(template.slug, capture.id, "paypal");
    return NextResponse.json({
      ok: true,
      heading: template.heading,
      downloadUrl: `/api/download?token=${encodeURIComponent(token)}`,
    });
  } catch (err) {
    console.error("PayPal capture-order error:", err);
    return NextResponse.json(
      { error: "Failed to capture PayPal payment." },
      { status: 500 }
    );
  }
}
