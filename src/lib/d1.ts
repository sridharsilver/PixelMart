export interface OrderRecord {
  order_id: string;
  slug: string;
  heading: string;
  email: string | null;
  amount_usd: number;
  provider: string;
  invoice_id: string | null;
  payment_id: string | null;
  status: "pending" | "paid" | "failed";
  download_token: string | null;
  created_at: string;
  updated_at: string;
}

interface D1ApiResponse<T = Record<string, unknown>> {
  success: boolean;
  errors?: Array<{ message: string }>;
  result?: Array<{
    success: boolean;
    results?: T[];
  }>;
}

function getConfig() {
  const accountId = (process.env.CF_ACCOUNT_ID || process.env.R2_ACCOUNT_ID || "").trim();
  const databaseId = (process.env.CF_D1_DATABASE_ID || "").trim();
  const apiToken = (process.env.CF_D1_API_TOKEN || "").trim();
  return { accountId, databaseId, apiToken };
}

export function isD1Configured(): boolean {
  const { accountId, databaseId, apiToken } = getConfig();
  return Boolean(accountId && databaseId && apiToken);
}

async function d1Query<T = Record<string, unknown>>(
  sql: string,
  params: Array<string | number | null> = []
): Promise<T[]> {
  const { accountId, databaseId, apiToken } = getConfig();
  if (!accountId || !databaseId || !apiToken) {
    throw new Error("Cloudflare D1 credentials are not configured.");
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
  });

  const data = (await res.json()) as D1ApiResponse<T>;
  if (!res.ok || !data.success) {
    const msg = data.errors?.[0]?.message || `HTTP ${res.status}`;
    throw new Error(`D1 query failed: ${msg}`);
  }
  return data.result?.[0]?.results || [];
}

export async function createOrder(input: {
  orderId: string;
  slug: string;
  heading: string;
  email?: string | null;
  amountUsd: number;
  provider: "crypto" | "paypal";
  invoiceId?: string | null;
}): Promise<void> {
  await d1Query(
    `INSERT INTO pixamart_orders (order_id, slug, heading, email, amount_usd, provider, invoice_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      input.orderId,
      input.slug,
      input.heading,
      input.email ? input.email.trim().toLowerCase() : null,
      input.amountUsd,
      input.provider,
      input.invoiceId || null,
    ]
  );
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const rows = await d1Query<OrderRecord>(
    `SELECT * FROM pixamart_orders WHERE order_id = ? LIMIT 1`,
    [orderId.trim()]
  );
  return rows[0] || null;
}

export async function getOrdersByEmail(email: string): Promise<OrderRecord[]> {
  return d1Query<OrderRecord>(
    `SELECT * FROM pixamart_orders WHERE email = ? ORDER BY created_at DESC LIMIT 20`,
    [email.trim().toLowerCase()]
  );
}

export async function markOrderPaid(input: {
  orderId: string;
  paymentId?: string | null;
  downloadToken: string;
}): Promise<void> {
  await d1Query(
    `UPDATE pixamart_orders
     SET status = 'paid',
         payment_id = COALESCE(?, payment_id),
         download_token = ?,
         updated_at = datetime('now')
     WHERE order_id = ?`,
    [input.paymentId || null, input.downloadToken, input.orderId]
  );
}

export async function markOrderStatus(orderId: string, status: "pending" | "failed"): Promise<void> {
  await d1Query(
    `UPDATE pixamart_orders SET status = ?, updated_at = datetime('now') WHERE order_id = ?`,
    [status, orderId]
  );
}
