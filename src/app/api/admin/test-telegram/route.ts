import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { isTelegramConfigured, sendTelegramAlert } from "@/lib/telegram";

export const runtime = "edge";

export async function POST(req: Request) {
  const authed = await verifyAdminRequest(req);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      { error: "Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel env vars first." },
      { status: 400 }
    );
  }

  const result = await sendTelegramAlert(
    `🔔 <b>PixelMart Admin Test Alert</b>\nYour Telegram order notifications are connected and working!`
  );
  if (!result.sent) {
    return NextResponse.json({ error: result.error || "Failed to send alert." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
