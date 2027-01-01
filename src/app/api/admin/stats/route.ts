import { NextResponse } from "next/server";
import { isAdminPasswordConfigured, verifyAdminRequest } from "@/lib/admin-auth";
import { getAdminDashboardData, getPricingSettings, isD1Configured } from "@/lib/d1";
import { isTelegramConfigured } from "@/lib/telegram";

export const runtime = "edge";

export async function GET(req: Request) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { authenticated: false, setupRequired: true },
      { status: 200 }
    );
  }

  const authed = await verifyAdminRequest(req);
  if (!authed) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json(
      { error: "Cloudflare D1 is not configured." },
      { status: 503 }
    );
  }

  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status") || "";
    const q = url.searchParams.get("q") || "";
    const [data, pricing] = await Promise.all([
      getAdminDashboardData({ status, q }),
      getPricingSettings(),
    ]);

    return NextResponse.json({
      authenticated: true,
      config: {
        d1Configured: true,
        telegramConfigured: isTelegramConfigured(),
        analyticsTableReady: data.analyticsTableReady,
      },
      pricing,
      ...data,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Failed to load admin stats.";
    console.error("Admin stats error:", detail);
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
