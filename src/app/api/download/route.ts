import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getTemplateBySlug } from "@/lib/catalog";
import { verifyDownloadToken } from "@/lib/tokens";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Missing download token." }, { status: 400 });
  }

  const payload = verifyDownloadToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired download link." }, { status: 403 });
  }

  const template = getTemplateBySlug(payload.slug);
  if (!template) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  // NOTE: For Vercel/serverless production, replace local disk read with a
  // Cloudflare R2 / S3 presigned GET redirect for the archive object.
  const baseDir = path.resolve(process.cwd(), process.env.TEMPLATES_ARCHIVE_DIR || "..");
  const filePath = path.resolve(baseDir, template.zipFile);

  // Prevent path traversal outside the archive directory
  if (!filePath.startsWith(baseDir + path.sep) || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Archive file unavailable." }, { status: 404 });
  }

  const fileBuffer = await fs.promises.readFile(filePath);
  const safeName = path.basename(filePath).replace(/[^a-zA-Z0-9._-]/g, "-");

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Content-Length": String(fileBuffer.byteLength),
      "Cache-Control": "private, no-store",
    },
  });
}
