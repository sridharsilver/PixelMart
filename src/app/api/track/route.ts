import { NextResponse } from "next/server";
import { isD1Configured, recordPageView } from "@/lib/d1";

export const runtime = "edge";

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

    await recordPageView({
      path: rawPath,
      eventType,
      slug: body.slug || null,
      country,
      referrer: body.referrer || null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return new NextResponse(null, { status: 204 });
  }
}
