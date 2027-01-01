import crypto from "crypto";

export interface DownloadTokenPayload {
  slug: string;
  orderId: string;
  provider: "paypal" | "crypto";
  exp: number; // Unix timestamp in seconds
}

function getSecret(): string {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DOWNLOAD_TOKEN_SECRET must be set to a random string (16+ chars) in production.");
  }
  return "dev-only-insecure-secret-change-in-env-local";
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function createDownloadToken(
  slug: string,
  orderId: string,
  provider: "paypal" | "crypto",
  ttlSeconds = 60 * 60 * 24 // 24 hours
): string {
  const payload: DownloadTokenPayload = {
    slug,
    orderId,
    provider,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyDownloadToken(token: string): DownloadTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encoded)) as DownloadTokenPayload;
    if (!payload.slug || !payload.orderId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
