import { NextResponse } from "next/server";
import { buildClearAdminCookieHeader } from "@/lib/admin-auth";

export const runtime = "edge";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.headers.set("Set-Cookie", buildClearAdminCookieHeader());
  return res;
}
