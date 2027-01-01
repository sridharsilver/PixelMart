import crypto from "crypto";

function getBaseUrl(): string {
  return process.env.NOWPAYMENTS_SANDBOX === "true"
    ? "https://api-sandbox.nowpayments.io/v1"
    : "https://api.nowpayments.io/v1";
}

export function isNowPaymentsConfigured(): boolean {
  return Boolean(process.env.NOWPAYMENTS_API_KEY);
}

export async function createCryptoInvoice(params: {
  slug: string;
  title: string;
  amountUsd: number;
  orderId: string;
}): Promise<{ invoiceId: string; invoiceUrl: string }> {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) {
    throw new Error("NOWPAYMENTS_API_KEY is not configured.");
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  const res = await fetch(`${getBaseUrl()}/invoice`, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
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
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`NOWPayments invoice failed (${res.status}): ${text}`);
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

export function verifyNowPaymentsSignature(payload: Record<string, unknown>, signature: string): boolean {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret || !signature) return false;

  const sortedJson = JSON.stringify(sortObject(payload));
  const hmac = crypto.createHmac("sha512", secret).update(sortedJson).digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(hmac, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
