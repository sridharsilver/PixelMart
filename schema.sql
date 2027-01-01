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
