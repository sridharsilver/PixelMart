import { NextResponse } from "next/server";
import { getTemplateBySlug } from "@/lib/catalog";
import { createR2PresignedDownloadUrl, isR2SigningConfigured } from "@/lib/r2";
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

  let objectKey: string;
  if (payload.slug === "all-177-bundle") {
    objectKey = "PixelMart-All-177-Templates.zip";
  } else {
    const template = getTemplateBySlug(payload.slug);
    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }
    objectKey = template.zipFile;
  }

  // Preferred: short-lived (5 min) SigV4 presigned URL directly from private R2 bucket.
  if (isR2SigningConfigured()) {
    try {
      const signedUrl = await createR2PresignedDownloadUrl(objectKey, 300);
      return NextResponse.redirect(signedUrl, {
        status: 302,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error("R2 presign error:", err);
      return NextResponse.json({ error: "Unable to generate download link." }, { status: 500 });
    }
  }

  // Fallback until R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY are configured in Vercel.
  const r2Base = (process.env.R2_DOWNLOAD_BASE_URL || "").replace(/\/$/, "");
  if (!r2Base) {
    return NextResponse.json(
      {
        error: "Archive storage is not configured yet. Set R2 credentials in environment variables.",
      },
      { status: 503 }
    );
  }

  const encodedPath = objectKey
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return NextResponse.redirect(`${r2Base}/${encodedPath}`, 302);
}
