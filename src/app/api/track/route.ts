import { NextResponse } from "next/server";
import { isD1Configured, recordPageView } from "@/lib/d1";

export const runtime = "edge";

async function computeDailyVisitorHash(req: Request): Promise<string | null> {
  try {
    const ip =
      (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      req.headers.get("cf-connecting-ip") ||
      "";
    const ua = req.headers.get("user-agent") || "";
    const day = new Date().toISOString().slice(0, 10);
    if (!ip && !ua) return null;

    const raw = `${ip}|${ua}|${day}`;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(digest))
      .slice(0, 8)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    if (!isD1Configured()) {
      return new NextResponse(null, { status: 204 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      path?: string;
      eventType?: string;
      slug?: string;
      referrer?: string;
    };

    const rawPath = (body.path || "").trim();
    if (!rawPath || rawPath.startsWith("/admin") || rawPath.startsWith("/api")) {
      return new NextResponse(null, { status: 204 });
    }

    const eventType =
      body.eventType === "demo_view" || body.eventType === "checkout_click"
        ? body.eventType
        : "pageview";

    const country =
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry") ||
      null;

    const visitorId = await computeDailyVisitorHash(req);

    await recordPageView({
      path: rawPath,
      eventType,
      slug: body.slug || null,
      country,
      referrer: body.referrer || null,
      visitorId,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
