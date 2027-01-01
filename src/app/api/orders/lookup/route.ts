import { NextResponse } from "next/server";
import { getOrderById, getOrdersByEmail, isD1Configured, type OrderRecord } from "@/lib/d1";

export const runtime = "edge";

function toPublicOrder(order: OrderRecord) {
  return {
    orderId: order.order_id,
    slug: order.slug,
    heading: order.heading,
    amountUsd: order.amount_usd,
    status: order.status,
    paymentId: order.payment_id,
    createdAt: order.created_at,
    downloadUrl:
      order.status === "paid" && order.download_token
        ? `/api/download?token=${encodeURIComponent(order.download_token)}`
        : null,
  };
}

export async function POST(req: Request) {
  try {
    if (!isD1Configured()) {
      return NextResponse.json(
        {
          error:
            "Order tracking database (Cloudflare D1) is not configured yet. Add CF_ACCOUNT_ID, CF_D1_DATABASE_ID, and CF_D1_API_TOKEN to your environment variables.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { query?: string };
    const query = (body.query || "").trim();
    if (!query) {
      return NextResponse.json(
        { error: "Please enter an Order ID (e.g. PM-...) or email address." },
        { status: 400 }
      );
    }

    if (query.includes("@")) {
      const orders = await getOrdersByEmail(query);
      return NextResponse.json({ orders: orders.map(toPublicOrder) });
    }

    const order = await getOrderById(query);
    return NextResponse.json({ orders: order ? [toPublicOrder(order)] : [] });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Unknown error";
    console.error("Order lookup error:", detail);
    return NextResponse.json({ error: "Unable to look up orders right now." }, { status: 500 });
  }
}
