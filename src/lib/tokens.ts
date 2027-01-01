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

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSha256(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return bytesToBase64Url(new Uint8Array(sig));
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createDownloadToken(
  slug: string,
  orderId: string,
  provider: "paypal" | "crypto",
  ttlSeconds = 60 * 60 * 24 // 24 hours
): Promise<string> {
  const payload: DownloadTokenPayload = {
    slug,
    orderId,
    provider,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSha256(encoded, getSecret());
  return `${encoded}.${sig}`;
}

export async function verifyDownloadToken(token: string): Promise<DownloadTokenPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = await hmacSha256(encoded, getSecret());
  if (!timingSafeEqualStr(sig, expectedSig)) {
    return null;
  }

  try {
    const json = new TextDecoder().decode(base64UrlToBytes(encoded));
    const payload = JSON.parse(json) as DownloadTokenPayload;
    if (!payload.slug || !payload.orderId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
