import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { isD1Configured, updatePricingSettings } from "@/lib/d1";

export const runtime = "edge";

export async function POST(req: Request) {
  const authed = await verifyAdminRequest(req);
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isD1Configured()) {
    return NextResponse.json({ error: "Cloudflare D1 is not configured." }, { status: 503 });
  }

  try {
    const body = (await req.json()) as {
      singlePrice?: number | string;
      bundlePrice?: number | string;
    };
    const singlePrice = Number(body.singlePrice);
    const bundlePrice = Number(body.bundlePrice);

    if (!Number.isFinite(singlePrice) || singlePrice < 0.5 || singlePrice > 999) {
      return NextResponse.json(
        { error: "Single template price must be between $0.50 and $999." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(bundlePrice) || bundlePrice < 1 || bundlePrice > 9999) {
      return NextResponse.json(
        { error: "Bundle price must be between $1 and $9,999." },
        { status: 400 }
      );
    }

    const updated = await updatePricingSettings({ singlePrice, bundlePrice });
    return NextResponse.json({ ok: true, pricing: updated });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Failed to save pricing.";
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
