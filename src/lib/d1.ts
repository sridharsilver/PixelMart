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

export interface AdminStatsSummary {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  failedOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  todayOrders: number;
}

export interface TrafficSummary {
  viewsToday: number;
  views7d: number;
  viewsTotal: number;
  uniqueToday: number;
  unique7d: number;
  uniqueTotal: number;
  demoViews7d: number;
  checkoutClicks7d: number;
}

export interface DailyMetric {
  day: string;
  views: number;
  orders: number;
}

export interface AdminDashboardData {
  summary: AdminStatsSummary;
  traffic: TrafficSummary;
  orders: OrderRecord[];
  topPages: Array<{ path: string; views: number }>;
  topTemplates: Array<{ slug: string; views: number; demos: number }>;
  countries: Array<{ country: string; views: number }>;
  daily: DailyMetric[];
  analyticsTableReady: boolean;
}

export async function recordPageView(input: {
  path: string;
  eventType?: "pageview" | "demo_view" | "checkout_click";
  slug?: string | null;
  country?: string | null;
  referrer?: string | null;
  visitorId?: string | null;
}): Promise<void> {
  await d1Query(
    `INSERT INTO pixamart_pageviews (path, event_type, slug, country, referrer, visitor_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.path.slice(0, 200),
      input.eventType || "pageview",
      input.slug ? input.slug.slice(0, 120) : null,
      input.country ? input.country.slice(0, 16) : null,
      input.referrer ? input.referrer.slice(0, 250) : null,
      input.visitorId ? input.visitorId.slice(0, 32) : null,
    ]
  );
}

export async function getAdminDashboardData(opts?: {
  status?: string;
  q?: string;
}): Promise<AdminDashboardData> {
  const summaryRows = await d1Query<{
    total_orders: number;
    paid_orders: number;
    pending_orders: number;
    failed_orders: number;
    total_revenue: number;
    today_revenue: number;
    today_orders: number;
  }>(`
    SELECT
      COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END), 0) AS paid_orders,
      COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS pending_orders,
      COALESCE(SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END), 0) AS failed_orders,
      COALESCE(SUM(CASE WHEN status = 'paid' THEN amount_usd ELSE 0 END), 0) AS total_revenue,
      COALESCE(SUM(CASE WHEN status = 'paid' AND date(created_at) = date('now') THEN amount_usd ELSE 0 END), 0) AS today_revenue,
      COALESCE(SUM(CASE WHEN date(created_at) = date('now') THEN 1 ELSE 0 END), 0) AS today_orders
    FROM pixamart_orders
  `);

  const sr = summaryRows[0];
  const summary: AdminStatsSummary = {
    totalOrders: Number(sr?.total_orders || 0),
    paidOrders: Number(sr?.paid_orders || 0),
    pendingOrders: Number(sr?.pending_orders || 0),
    failedOrders: Number(sr?.failed_orders || 0),
    totalRevenue: Number(sr?.total_revenue || 0),
    todayRevenue: Number(sr?.today_revenue || 0),
    todayOrders: Number(sr?.today_orders || 0),
  };

  const whereParts: string[] = [];
  const params: Array<string | number | null> = [];
  const status = (opts?.status || "").trim().toLowerCase();
  if (status === "paid" || status === "pending" || status === "failed") {
    whereParts.push("status = ?");
    params.push(status);
  }
  const q = (opts?.q || "").trim().toLowerCase();
  if (q) {
    whereParts.push("(LOWER(order_id) LIKE ? OR LOWER(COALESCE(email, '')) LIKE ? OR LOWER(heading) LIKE ? OR LOWER(slug) LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const orders = await d1Query<OrderRecord>(
    `SELECT * FROM pixamart_orders ${whereClause} ORDER BY created_at DESC LIMIT 100`,
    params
  );

  const orderDailyRows = await d1Query<{ day: string; orders: number }>(`
    SELECT date(created_at) AS day, COUNT(*) AS orders
    FROM pixamart_orders
    WHERE created_at >= datetime('now', '-13 days')
    GROUP BY date(created_at)
  `);

  let analyticsTableReady = true;
  let traffic: TrafficSummary = {
    viewsToday: 0,
    views7d: 0,
    viewsTotal: 0,
    uniqueToday: 0,
    unique7d: 0,
    uniqueTotal: 0,
    demoViews7d: 0,
    checkoutClicks7d: 0,
  };
  let topPages: Array<{ path: string; views: number }> = [];
  let topTemplates: Array<{ slug: string; views: number; demos: number }> = [];
  let countries: Array<{ country: string; views: number }> = [];
  let viewDailyRows: Array<{ day: string; views: number }> = [];

  try {
    const pvSummary = await d1Query<{
      views_today: number;
      views_7d: number;
      views_total: number;
      unique_today: number;
      unique_7d: number;
      unique_total: number;
      demo_views_7d: number;
      checkout_clicks_7d: number;
    }>(`
      SELECT
        COALESCE(SUM(CASE WHEN event_type = 'pageview' AND date(created_at) = date('now') THEN 1 ELSE 0 END), 0) AS views_today,
        COALESCE(SUM(CASE WHEN event_type = 'pageview' AND created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) AS views_7d,
        COALESCE(SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END), 0) AS views_total,
        COUNT(DISTINCT CASE WHEN event_type = 'pageview' AND date(created_at) = date('now') AND visitor_id IS NOT NULL THEN visitor_id END) AS unique_today,
        COUNT(DISTINCT CASE WHEN event_type = 'pageview' AND created_at >= datetime('now', '-7 days') AND visitor_id IS NOT NULL THEN visitor_id END) AS unique_7d,
        COUNT(DISTINCT CASE WHEN event_type = 'pageview' AND visitor_id IS NOT NULL THEN visitor_id END) AS unique_total,
        COALESCE(SUM(CASE WHEN event_type = 'demo_view' AND created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) AS demo_views_7d,
        COALESCE(SUM(CASE WHEN event_type = 'checkout_click' AND created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) AS checkout_clicks_7d
      FROM pixamart_pageviews
    `);
    const pr = pvSummary[0];
    traffic = {
      viewsToday: Number(pr?.views_today || 0),
      views7d: Number(pr?.views_7d || 0),
      viewsTotal: Number(pr?.views_total || 0),
      uniqueToday: Number(pr?.unique_today || 0),
      unique7d: Number(pr?.unique_7d || 0),
      uniqueTotal: Number(pr?.unique_total || 0),
      demoViews7d: Number(pr?.demo_views_7d || 0),
      checkoutClicks7d: Number(pr?.checkout_clicks_7d || 0),
    };

    const [tp, tt, cs, vd] = await Promise.all([
      d1Query<{ path: string; views: number }>(`
        SELECT path, COUNT(*) AS views
        FROM pixamart_pageviews
        WHERE event_type = 'pageview' AND created_at >= datetime('now', '-30 days')
        GROUP BY path
        ORDER BY views DESC
        LIMIT 10
      `),
      d1Query<{ slug: string; views: number; demos: number }>(`
        SELECT
          slug,
          COALESCE(SUM(CASE WHEN event_type = 'pageview' THEN 1 ELSE 0 END), 0) AS views,
          COALESCE(SUM(CASE WHEN event_type = 'demo_view' THEN 1 ELSE 0 END), 0) AS demos
        FROM pixamart_pageviews
        WHERE slug IS NOT NULL AND slug != '' AND created_at >= datetime('now', '-30 days')
        GROUP BY slug
        ORDER BY (views + demos) DESC
        LIMIT 10
      `),
      d1Query<{ country: string; views: number }>(`
        SELECT COALESCE(NULLIF(country, ''), 'Unknown') AS country, COUNT(*) AS views
        FROM pixamart_pageviews
        WHERE event_type = 'pageview' AND created_at >= datetime('now', '-30 days')
        GROUP BY country
        ORDER BY views DESC
        LIMIT 8
      `),
      d1Query<{ day: string; views: number }>(`
        SELECT date(created_at) AS day, COUNT(*) AS views
        FROM pixamart_pageviews
        WHERE event_type = 'pageview' AND created_at >= datetime('now', '-13 days')
        GROUP BY date(created_at)
      `),
    ]);

    topPages = tp.map((r) => ({ path: r.path, views: Number(r.views || 0) }));
    topTemplates = tt.map((r) => ({
      slug: r.slug,
      views: Number(r.views || 0),
      demos: Number(r.demos || 0),
    }));
    countries = cs.map((r) => ({ country: r.country, views: Number(r.views || 0) }));
    viewDailyRows = vd;
  } catch {
    analyticsTableReady = false;
  }

  const viewsMap = new Map(viewDailyRows.map((r) => [r.day, Number(r.views || 0)]));
  const ordersMap = new Map(orderDailyRows.map((r) => [r.day, Number(r.orders || 0)]));
  const daily: DailyMetric[] = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    daily.push({
      day: key,
      views: viewsMap.get(key) || 0,
      orders: ordersMap.get(key) || 0,
    });
  }

  return {
    summary,
    traffic,
    orders,
    topPages,
    topTemplates,
    countries,
    daily,
    analyticsTableReady,
  };
}

export interface PricingSettings {
  singlePrice: number;
  bundlePrice: number;
}

export const DEFAULT_PRICING: PricingSettings = {
  singlePrice: Number(process.env.TEMPLATE_PRICE_USD || "9.99"),
  bundlePrice: 199,
};

function sanitizePrice(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0.5 || n > 9999) return fallback;
  return Math.round(n * 100) / 100;
}

export async function getPricingSettings(): Promise<PricingSettings> {
  if (!isD1Configured()) return { ...DEFAULT_PRICING };
  try {
    const rows = await d1Query<{ key: string; value: string }>(
      `SELECT key, value FROM pixamart_settings WHERE key IN ('single_price', 'bundle_price')`
    );
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      singlePrice: sanitizePrice(map.get("single_price"), DEFAULT_PRICING.singlePrice),
      bundlePrice: sanitizePrice(map.get("bundle_price"), DEFAULT_PRICING.bundlePrice),
    };
  } catch {
    return { ...DEFAULT_PRICING };
  }
}

export async function updatePricingSettings(input: PricingSettings): Promise<PricingSettings> {
  const singlePrice = sanitizePrice(input.singlePrice, DEFAULT_PRICING.singlePrice);
  const bundlePrice = sanitizePrice(input.bundlePrice, DEFAULT_PRICING.bundlePrice);

  await d1Query(
    `INSERT INTO pixamart_settings (key, value, updated_at) VALUES ('single_price', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    [String(singlePrice)]
  );
  await d1Query(
    `INSERT INTO pixamart_settings (key, value, updated_at) VALUES ('bundle_price', ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    [String(bundlePrice)]
  );

  return { singlePrice, bundlePrice };
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  order_id: string | null;
  topic: string;
  message: string;
  created_at: string;
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  orderId?: string | null;
  topic: string;
  message: string;
}): Promise<void> {
  await d1Query(
    `INSERT INTO pixamart_messages (name, email, order_id, topic, message)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.name.slice(0, 120),
      input.email.slice(0, 160),
      input.orderId ? input.orderId.slice(0, 80) : null,
      input.topic.slice(0, 80),
      input.message.slice(0, 2000),
    ]
  );
}

export async function getContactMessages(limit = 50): Promise<ContactMessageRecord[]> {
  try {
    return await d1Query<ContactMessageRecord>(
      `SELECT id, name, email, order_id, topic, message, created_at
       FROM pixamart_messages
       ORDER BY id DESC
       LIMIT ?`,
      [limit]
    );
  } catch {
    return [];
  }
}
