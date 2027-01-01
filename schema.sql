-- Cloudflare D1 Schema for PixelMart Orders (reuses existing D1 database "generaldb")
-- Table prefix: pixamart
-- Run once in Cloudflare Dashboard -> D1 -> generaldb -> Console

CREATE TABLE IF NOT EXISTS pixamart_orders (
  order_id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  heading TEXT NOT NULL,
  email TEXT,
  amount_usd REAL NOT NULL,
  provider TEXT NOT NULL DEFAULT 'crypto',
  invoice_id TEXT,
  payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | failed
  download_token TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pixamart_orders_email ON pixamart_orders(email);
CREATE INDEX IF NOT EXISTS idx_pixamart_orders_status ON pixamart_orders(status);

CREATE TABLE IF NOT EXISTS pixamart_pageviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'pageview', -- pageview | demo_view | checkout_click
  slug TEXT,
  country TEXT,
  referrer TEXT,
  visitor_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pixamart_pv_created ON pixamart_pageviews(created_at);
CREATE INDEX IF NOT EXISTS idx_pixamart_pv_path ON pixamart_pageviews(path);
CREATE INDEX IF NOT EXISTS idx_pixamart_pv_visitor ON pixamart_pageviews(visitor_id);

CREATE TABLE IF NOT EXISTS pixamart_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pixamart_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  order_id TEXT,
  topic TEXT NOT NULL DEFAULT 'General',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
