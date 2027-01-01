import { NextResponse } from "next/server";
import { getOrderById, isD1Configured, markOrderPaid, markOrderStatus } from "@/lib/d1";
import { verifyNowPaymentsSignature } from "@/lib/nowpayments";
import { createDownloadToken } from "@/lib/tokens";
import { notifyOrderPaid } from "@/lib/telegram";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("x-nowpayments-sig") || "";
    const payload = (await req.json()) as Record<string, unknown>;

    const isValid = await verifyNowPaymentsSignature(payload, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid IPN signature." }, { status: 401 });
    }

    const orderId = String(payload.order_id || "").trim();
    const paymentId = payload.payment_id ? String(payload.payment_id) : null;
    const paymentStatus = String(payload.payment_status || "").toLowerCase();

    if (orderId && isD1Configured()) {
      if (paymentStatus === "finished" || paymentStatus === "confirmed") {
        const order = await getOrderById(orderId);
        if (order && order.status !== "paid") {
          const token = await createDownloadToken(order.slug, orderId, "crypto", 60 * 60 * 24 * 7);
          await markOrderPaid({ orderId, paymentId, downloadToken: token });
          await notifyOrderPaid({
            orderId,
            heading: order.heading,
            amountUsd: Number(order.amount_usd || 0),
            email: order.email,
          });
        }
      } else if (paymentStatus === "failed" || paymentStatus === "expired") {
        await markOrderStatus(orderId, "failed");
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("NOWPayments webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
