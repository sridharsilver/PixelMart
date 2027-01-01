import { NextResponse } from "next/server";
import { getTemplateBySlug } from "@/lib/catalog";
import { verifyDownloadToken } from "@/lib/tokens";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Missing download token." }, { status: 400 });
  }

  const payload = await verifyDownloadToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired download link." }, { status: 403 });
  }

  const template = getTemplateBySlug(payload.slug);
  if (!template) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  // Edge-compatible delivery: redirect to Cloudflare R2 / object storage base URL.
  // Set R2_DOWNLOAD_BASE_URL in Cloudflare Pages environment variables.
  const r2Base = (process.env.R2_DOWNLOAD_BASE_URL || "").replace(/\/$/, "");
  if (!r2Base) {
    return NextResponse.json(
      {
        error:
          "Archive storage is not configured yet. Upload the ZIP archives to Cloudflare R2 and set R2_DOWNLOAD_BASE_URL.",
      },
      { status: 503 }
    );
  }

  const encodedPath = template.zipFile
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return NextResponse.redirect(`${r2Base}/${encodedPath}`, 302);
}
