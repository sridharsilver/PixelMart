# PixelMart – Custom Domain Setup Checklist

Use this guide whenever you purchase and connect a custom domain (example: `yourdomain.com`) to **PixelMart**.

---

## Current Live Infrastructure (Reference)
- **Custom Domain:** `https://pixelmart.download`
- **Demos CDN Subdomain:** `https://demos.pixelmart.download`
- **Downloads CDN Subdomain:** `https://files.pixelmart.download`
- **Production App (Vercel):** `https://pixel-mart-sage.vercel.app`
- **GitHub Repo:** `https://github.com/sridharsilver/PixelMart` (`main` branch)
- **Cloudflare Account ID:** `191c96d8810e62dbddde1c7612ab3c72`
- **Cloudflare D1 Database:** `generaldb` (`f040d19b-3be2-4c2c-a513-2b06a6982cf9`) — table: `pixamart_orders`
- **Cloudflare R2 Buckets:**
  - `pixelmart-templates` (177 ZIP archives)
  - `pixelmart-demos` (177 live demo websites)

---

## Step 1: Add Your Domain in Vercel
1. Open **Vercel → `pixel-mart` → Settings → Domains**.
2. Enter your domain (e.g. `yourdomain.com` or `www.yourdomain.com`) and click **Add**.
3. Copy the DNS record shown by Vercel:
   - **Root domain (`yourdomain.com`):** `A` record → `76.76.21.21`
   - **Subdomain (`www` / `store`):** `CNAME` record → `cname.vercel-dns.com`

---

## Step 2: Add DNS Records (Cloudflare DNS / GoDaddy / Namecheap)
1. Add the `A` and/or `CNAME` record from Step 1.
2. **If using Cloudflare DNS:** Set Proxy status to **`DNS only` (Grey cloud)** so Vercel issues the SSL certificate quickly without redirect loops.
3. Wait until Vercel shows **Valid Configuration / SSL Active** (usually 1–5 minutes).

---

## Step 3: Update Vercel Environment Variables
Go to **Vercel → `pixel-mart` → Settings → Environment Variables** and update:
- `NEXT_PUBLIC_SITE_URL` = `https://yourdomain.com` *(no trailing slash)*
- *(Do NOT add `NEXT_PUBLIC_CRYPTO_PAYMENT_URL` on Vercel — leave it unset so automatic dynamic invoices + D1 order tracking stay enabled.)*

After saving, go to **Deployments → Latest → `⋯` → Redeploy**.

---

## Step 4: Update NOWPayments Webhook (IPN Callback URL)
1. Open **NOWPayments Dashboard → Settings → Instant Payment Notifications (IPN)**.
2. Update **IPN Callback URL** to:
   ```text
   https://yourdomain.com/api/payments/crypto/webhook
   ```
3. Save changes.

---

## Step 5 (Recommended Speed Boost): Custom Domains for R2 Buckets
Using `r2.dev` bypasses Cloudflare CDN edge caching. Connecting custom subdomains gives **global CDN caching + Brotli compression (3–5× faster demo loading)**:

1. **Demos Bucket:**
   - **Cloudflare → R2 → `pixelmart-demos` → Settings → Custom Domains → Add**
   - Enter: `demos.yourdomain.com`
   - Update Vercel env var: `NEXT_PUBLIC_DEMO_BASE_URL` = `https://demos.yourdomain.com`
2. **ZIP Downloads Bucket:**
   - **Cloudflare → R2 → `pixelmart-templates` → Settings → Custom Domains → Add**
   - Enter: `files.yourdomain.com`
   - Update Vercel env var: `R2_DOWNLOAD_BASE_URL` = `https://files.yourdomain.com`
3. **Redeploy** Vercel so the new `NEXT_PUBLIC_DEMO_BASE_URL` is embedded in all 177 `/demo/[slug]` pages.

---

## Step 6: Post-Domain Verification Checklist
- [ ] `https://yourdomain.com` loads with valid HTTPS lock icon
- [ ] `https://yourdomain.com/sitemap.xml` shows `https://yourdomain.com/...` URLs
- [ ] `https://yourdomain.com/demo/agency-acuas` opens live demo cleanly
- [ ] Clicking **Pay $9.99 with Crypto** creates a dynamic invoice and shows an `Order: PM-...` bar + **Track Status →** link
- [ ] `https://yourdomain.com/orders` finds that order ID in `generaldb.pixamart_orders`
- [ ] Clicking **All 177 Bundle — $199** opens the `$199` NOWPayments embed modal
- [ ] Delete the test order row from `generaldb.pixamart_orders` after verifying
