function getBaseUrl(): string {
  return (process.env.NOWPAYMENTS_SANDBOX || "").trim().toLowerCase() === "true"
    ? "https://api-sandbox.nowpayments.io/v1"
    : "https://api.nowpayments.io/v1";
}

export function isNowPaymentsConfigured(): boolean {
  return Boolean((process.env.NOWPAYMENTS_API_KEY || "").trim());
}

export async function createCryptoInvoice(params: {
  slug: string;
  title: string;
  amountUsd: number;
  orderId: string;
}): Promise<{ invoiceId: string; invoiceUrl: string }> {
  const apiKey = (process.env.NOWPAYMENTS_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error("NOWPAYMENTS_API_KEY is not configured.");
  }

  const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://pixelmartt.pages.dev")
    .trim()
    .replace(/\/$/, "");
  const siteUrl = rawSiteUrl.startsWith("http") ? rawSiteUrl : `https://${rawSiteUrl}`;

  const endpoint = `${getBaseUrl()}/invoice`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "PixelMart/1.0",
    },
    body: JSON.stringify({
      price_amount: params.amountUsd,
      price_currency: "usd",
      order_id: params.orderId,
      order_description: `${params.title} (PixelMart)`,
      ipn_callback_url: `${siteUrl}/api/payments/crypto/webhook`,
      success_url: `${siteUrl}/checkout/success?provider=crypto&slug=${encodeURIComponent(
        params.slug
      )}&orderId=${encodeURIComponent(params.orderId)}`,
      cancel_url: `${siteUrl}/templates/${encodeURIComponent(params.slug)}`,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`NOWPayments invoice failed (${res.status}) [${endpoint}]: ${text}`);
  }

  const data = (await res.json()) as { id: string | number; invoice_url: string };
  return {
    invoiceId: String(data.id),
    invoiceUrl: data.invoice_url,
  };
}

/** Sort object keys recursively as required by NOWPayments HMAC-SHA512 IPN verification. */
function sortObject(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(sortObject);
  }
  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObject((obj as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return obj;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyNowPaymentsSignature(
  payload: Record<string, unknown>,
  signature: string
): Promise<boolean> {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret || !signature) return false;

  const sortedJson = JSON.stringify(sortObject(payload));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(sortedJson));
  const hmacHex = bytesToHex(new Uint8Array(sigBuf));
  return timingSafeEqualStr(signature.toLowerCase(), hmacHex.toLowerCase());
}
