import { NextResponse } from "next/server";
import { getPricingSettings } from "@/lib/d1";

export const runtime = "edge";

export async function GET() {
  const pricing = await getPricingSettings();
  return NextResponse.json(pricing, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
    },
  });
}
