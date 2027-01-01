const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(input: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return toHex(hash);
}

async function hmacSha256(key: ArrayBuffer | Uint8Array, message: string): Promise<ArrayBuffer> {
  const rawKey = key instanceof Uint8Array ? key.slice() : key;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message));
}

function rfc3986Encode(str: string): string {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) =>
    `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function getR2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || process.env.CF_ACCOUNT_ID || "").trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
  const bucket = (process.env.R2_TEMPLATES_BUCKET || "pixelmart-templates").trim();
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

export function isR2SigningConfigured(): boolean {
  const { accountId, accessKeyId, secretAccessKey, bucket } = getR2Config();
  return Boolean(accountId && accessKeyId && secretAccessKey && bucket);
}

/**
 * Generates an AWS SigV4 presigned GET URL for a private Cloudflare R2 object.
 * Works on Edge & Node runtimes with zero external dependencies.
 */
export async function createR2PresignedDownloadUrl(
  objectKey: string,
  expiresSeconds = 300
): Promise<string> {
  const { accountId, accessKeyId, secretAccessKey, bucket } = getR2Config();
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error("R2 signing credentials are not configured.");
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = "auto";
  const service = "s3";

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const cleanKey = objectKey.replace(/^\/+/, "");
  const encodedKey = cleanKey.split("/").map(rfc3986Encode).join("/");
  const canonicalUri = `/${rfc3986Encode(bucket)}/${encodedKey}`;

  const fileName = cleanKey.split("/").pop() || "template.zip";
  const contentDisposition = `attachment; filename="${fileName.replace(/"/g, "")}"`;

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expiresSeconds)],
    ["X-Amz-SignedHeaders", "host"],
    ["response-content-disposition", contentDisposition],
  ];

  queryParams.sort((a, b) => a[0].localeCompare(b[0]));
  const canonicalQueryString = queryParams
    .map(([k, v]) => `${rfc3986Encode(k)}=${rfc3986Encode(v)}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    "GET",
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = await hmacSha256(encoder.encode(`AWS4${secretAccessKey}`), dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  const kSigning = await hmacSha256(kService, "aws4_request");
  const signature = toHex(await hmacSha256(kSigning, stringToSign));

  return `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
}
