import { NextResponse } from "next/server";
import {
  buildAdminCookieHeader,
  createAdminSessionToken,
  isAdminPasswordConfigured,
  verifyPassword,
} from "@/lib/admin-auth";

export const runtime = "edge";

export async function POST(req: Request) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      {
        error:
          "ADMIN_PASSWORD is not set. Add ADMIN_PASSWORD in .env.local and Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { password?: string };
    const password = String(body.password || "");
    if (!verifyPassword(password)) {
      return NextResponse.json({ error: "Invalid password." }, { status: 401 });
    }

    const token = await createAdminSessionToken();
    const res = NextResponse.json({ ok: true });
    res.headers.set("Set-Cookie", buildAdminCookieHeader(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
