import { NextResponse } from "next/server";
import { verifyNowPaymentsSignature } from "@/lib/nowpayments";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("x-nowpayments-sig") || "";
    const payload = (await req.json()) as Record<string, unknown>;

    const isValid = await verifyNowPaymentsSignature(payload, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid IPN signature." }, { status: 401 });
    }

    const orderId = String(payload.order_id || "");
    const paymentStatus = String(payload.payment_status || "").toLowerCase();

    if (paymentStatus === "finished" || paymentStatus === "confirmed") {
      // TODO: Look up orderId in your database (Supabase/D1), mark it "paid",
      // generate a download token with await createDownloadToken(slug, orderId, "crypto"),
      // and email the signed link to the buyer via Resend.
      console.log(`NOWPayments order confirmed: ${orderId} (${paymentStatus})`);
    } else {
      console.log(`NOWPayments IPN update: ${orderId} -> ${paymentStatus}`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("NOWPayments webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
