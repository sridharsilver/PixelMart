"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  Globe2,
  Home,
  Layers3,
  Lock,
  LogOut,
  Mail,
  MousePointerClick,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Smartphone,
  XCircle,
} from "lucide-react";

interface OrderRecord {
  order_id: string;
  slug: string;
  heading: string;
  email: string | null;
  amount_usd: number;
  provider: string;
  invoice_id: string | null;
  payment_id: string | null;
  status: "pending" | "paid" | "failed";
  created_at: string;
  updated_at: string;
}

interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  order_id: string | null;
  topic: string;
  message: string;
  created_at: string;
}

interface AdminStatsPayload {
  authenticated: boolean;
  setupRequired?: boolean;
  config?: {
    d1Configured: boolean;
    telegramConfigured: boolean;
    analyticsTableReady: boolean;
  };
  pricing?: {
    singlePrice: number;
    bundlePrice: number;
  };
  summary: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    failedOrders: number;
    totalRevenue: number;
    todayRevenue: number;
    todayOrders: number;
  };
  traffic: {
    viewsToday: number;
    views7d: number;
    viewsTotal: number;
    uniqueToday: number;
    unique7d: number;
    uniqueTotal: number;
    demoViews7d: number;
    checkoutClicks7d: number;
  };
  orders: OrderRecord[];
  messages?: ContactMessageRecord[];
  topPages: Array<{ path: string; views: number }>;
  topTemplates: Array<{ slug: string; views: number; demos: number }>;
  countries: Array<{ country: string; views: number }>;
  daily: Array<{ day: string; views: number; orders: number }>;
}

type AdminView = "home" | "orders" | "traffic" | "settings";

function formatCountryName(code: string): string {
  const clean = (code || "").trim().toUpperCase();
  if (!clean || clean === "UNKNOWN" || clean.length !== 2) return code || "Unknown";
  try {
    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    return regionNames.of(clean) || clean;
  } catch {
    return clean;
  }
}

function formatUtcDate(raw: string): string {
  try {
    const iso = raw.includes("T") ? raw : raw.replace(" ", "T") + "Z";
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return raw;
  }
}

export function AdminDashboard() {
  const [authState, setAuthState] = useState<"loading" | "login" | "setup" | "ready">("loading");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [view, setView] = useState<AdminView>("home");
  const [ordersSubTab, setOrdersSubTab] = useState<"orders" | "messages">("orders");
  const [statusFilter, setStatusFilter] = useState<"all" | "paid" | "pending" | "failed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [telegramMsg, setTelegramMsg] = useState("");
  const [telegramBusy, setTelegramBusy] = useState(false);

  const [singlePriceInput, setSinglePriceInput] = useState("9.99");
  const [bundlePriceInput, setBundlePriceInput] = useState("199");
  const [pricingBusy, setPricingBusy] = useState(false);
  const [pricingMsg, setPricingMsg] = useState("");

  const loadStats = useCallback(
    async (opts?: { status?: string; q?: string; silent?: boolean }) => {
      if (!opts?.silent) setRefreshing(true);
      setError("");
      try {
        const params = new URLSearchParams();
        const st = opts?.status ?? statusFilter;
        const q = opts?.q ?? searchQuery;
        if (st && st !== "all") params.set("status", st);
        if (q.trim()) params.set("q", q.trim());

        const res = await fetch(`/api/admin/stats?${params.toString()}`, {
          cache: "no-store",
        });

        if (res.status === 401) {
          setAuthState("login");
          setStats(null);
          return;
        }

        const data = (await res.json()) as AdminStatsPayload & { error?: string };
        if (data.setupRequired) {
          setAuthState("setup");
          return;
        }
        if (!res.ok) {
          setError(data.error || "Failed to load dashboard data.");
          setAuthState("ready");
          return;
        }

        setStats(data);
        if (data.pricing) {
          setSinglePriceInput(String(data.pricing.singlePrice));
          setBundlePriceInput(String(data.pricing.bundlePrice));
        }
        setAuthState("ready");
      } catch {
        setError("Network error while loading stats.");
        setAuthState((prev) => (prev === "loading" ? "login" : prev));
      } finally {
        setRefreshing(false);
      }
    },
    [statusFilter, searchQuery]
  );

  useEffect(() => {
    void loadStats({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchView = (next: AdminView) => {
    setView(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Invalid password.");
        return;
      }
      setPassword("");
      await loadStats();
    } catch {
      setLoginError("Unable to reach login server.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setStats(null);
    setAuthState("login");
  }

  async function handleTestTelegram() {
    setTelegramBusy(true);
    setTelegramMsg("");
    try {
      const res = await fetch("/api/admin/test-telegram", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setTelegramMsg(`Error: ${data.error || "Failed to send alert."}`);
      } else {
        setTelegramMsg("Success! Check your Telegram app for the test message.");
      }
    } catch {
      setTelegramMsg("Error: Network failed.");
    } finally {
      setTelegramBusy(false);
    }
  }

  async function handleSavePricing(e: React.FormEvent) {
    e.preventDefault();
    setPricingBusy(true);
    setPricingMsg("");
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          singlePrice: Number(singlePriceInput),
          bundlePrice: Number(bundlePriceInput),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        pricing?: { singlePrice: number; bundlePrice: number };
      };
      if (!res.ok) {
        setPricingMsg(`Error: ${data.error || "Failed to save prices."}`);
      } else {
        if (data.pricing) {
          setSinglePriceInput(String(data.pricing.singlePrice));
          setBundlePriceInput(String(data.pricing.bundlePrice));
        }
        setPricingMsg("Saved! Live site & NOWPayments invoices updated immediately.");
      }
    } catch {
      setPricingMsg("Error: Network failed.");
    } finally {
      setPricingBusy(false);
    }
  }

  if (authState === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-sm text-slate-300">
          <RefreshCw className="h-4 w-4 animate-spin text-indigo-400" />
          <span>Loading PixelMart Admin...</span>
        </div>
      </div>
    );
  }

  if (authState === "setup") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white">Admin Setup Required</h1>
              <p className="text-xs text-slate-400">One quick env variable to unlock `/admin`</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-slate-300">
            Add <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-300">ADMIN_PASSWORD</code>{" "}
            in Vercel → Settings → Environment Variables (and{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">.env.local</code> for
            local testing), then redeploy.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Optional for instant phone alerts: add{" "}
            <code className="rounded bg-white/10 px-1 text-slate-300">TELEGRAM_BOT_TOKEN</code> and{" "}
            <code className="rounded bg-white/10 px-1 text-slate-300">TELEGRAM_CHAT_ID</code>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  if (authState === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <form onSubmit={handleLogin} className="glass-panel w-full max-w-sm rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
              <Layers3 className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-white">PixelMart Admin</h1>
            <p className="mt-1 text-xs text-slate-400">
              Sign in to monitor live traffic & orders
            </p>
          </div>

          <div className="mt-6">
            <label htmlFor="admin-password" className="sr-only">
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoFocus
              required
              className="glass-input w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
            />
          </div>

          {loginError && (
            <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginBusy}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {loginBusy ? "Signing in..." : "Unlock Dashboard"}
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-xs text-slate-400 transition hover:text-white"
          >
            ← Back to pixelmart.download
          </Link>
        </form>
      </div>
    );
  }

  const maxViews = Math.max(1, ...(stats?.daily.map((d) => d.views) || [1]));
  const pendingCount = stats?.summary.pendingOrders || 0;

  const navItems: Array<{
    id: AdminView;
    label: string;
    desktopLabel: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: "home", label: "Home", desktopLabel: "Dashboard", icon: Home },
    {
      id: "orders",
      label: "Orders",
      desktopLabel: "Orders",
      icon: ShoppingBag,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    { id: "traffic", label: "Traffic", desktopLabel: "Traffic", icon: Eye },
    { id: "settings", label: "Settings", desktopLabel: "Settings", icon: Settings },
  ];

  const pageTitles: Record<AdminView, string> = {
    home: "PM Admin",
    orders: "Orders",
    traffic: "Traffic",
    settings: "Settings",
  };

  const renderOrderCard = (order: OrderRecord) => {
    const badgeClass =
      order.status === "paid"
        ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
        : order.status === "failed"
          ? "border-rose-400/30 bg-rose-500/15 text-rose-300"
          : "border-amber-400/30 bg-amber-500/15 text-amber-300";

    const StatusIcon =
      order.status === "paid"
        ? CheckCircle2
        : order.status === "failed"
          ? XCircle
          : Clock;

    return (
      <div
        key={order.order_id}
        className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-white/20"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <code className="text-xs font-semibold text-cyan-300">{order.order_id}</code>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${badgeClass}`}
              >
                <StatusIcon className="h-3 w-3" />
                {order.status}
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-medium text-white">{order.heading}</p>
            <p className="mt-0.5 text-xs text-slate-400">
              {order.email || "No email"} · {formatUtcDate(order.created_at)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-white">
              ${Number(order.amount_usd || 0).toFixed(2)}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">{order.provider}</p>
          </div>
        </div>
      </div>
    );
  };

  const renderTrafficChart = () => (
    <section className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">Last 14 Days Traffic</h2>
        </div>
        <span className="text-[11px] text-slate-400">Pageviews per day</span>
      </div>

      <div className="mt-4 flex h-28 items-end gap-1.5 sm:gap-2">
        {(stats?.daily || []).map((d) => {
          const pct = Math.max(d.views > 0 ? 10 : 3, Math.round((d.views / maxViews) * 100));
          return (
            <div key={d.day} className="group flex flex-1 flex-col items-center gap-1.5">
              <div className="relative flex h-20 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-indigo-500/80 to-cyan-400/90 transition-all group-hover:brightness-125"
                  style={{ height: `${pct}%` }}
                  title={`${d.day}: ${d.views} views, ${d.orders} orders`}
                />
              </div>
              <span className="text-[9px] text-slate-500 sm:text-[10px]">{d.day.slice(8)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl overflow-x-hidden px-3 pb-28 pt-3 sm:px-6 md:pb-12 md:pt-6">
      {/* Top App Bar */}
      <header className="glass-header sticky top-2 z-40 flex items-center justify-between rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/30">
            <Layers3 className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white sm:text-lg">{pageTitles[view]}</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">pixelmart.download monitor</p>
          </div>
        </div>

        {/* Desktop Nav Pills */}
        <nav className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchView(item.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/20"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.desktopLabel}</span>
                {item.badge !== undefined && (
                  <span className="ml-0.5 rounded-full bg-amber-400 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadStats()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            title="Refresh"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-cyan-300" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
            title="Log out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* VIEW 1: DASHBOARD / HOME */}
      {view === "home" && (
        <div className="mt-4 space-y-4">
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Revenue</span>
                <DollarSign className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">
                ${(stats?.summary.totalRevenue || 0).toFixed(2)}
              </p>
              <p className="mt-1 text-[11px] text-emerald-300">
                +${(stats?.summary.todayRevenue || 0).toFixed(2)} today
              </p>
            </div>

            <button
              type="button"
              onClick={() => switchView("orders")}
              className="glass-card rounded-2xl p-4 text-left transition hover:border-indigo-400/40"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Paid Orders</span>
                <ShoppingBag className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">
                {stats?.summary.paidOrders || 0}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {pendingCount} pending · {stats?.summary.todayOrders || 0} today
              </p>
            </button>

            <button
              type="button"
              onClick={() => switchView("traffic")}
              className="glass-card rounded-2xl p-4 text-left transition hover:border-cyan-400/40"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Unique Today</span>
                <Eye className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">
                {stats?.traffic.uniqueToday || 0}
              </p>
              <p className="mt-1 text-[11px] text-cyan-300">
                {stats?.traffic.unique7d || 0} (7d) · {stats?.traffic.viewsToday || 0} views
              </p>
            </button>

            <button
              type="button"
              onClick={() => switchView("traffic")}
              className="glass-card rounded-2xl p-4 text-left transition hover:border-fuchsia-400/40"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Demo Views (7d)</span>
                <MousePointerClick className="h-4 w-4 text-fuchsia-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">
                {stats?.traffic.demoViews7d || 0}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {stats?.traffic.viewsTotal || 0} total views
              </p>
            </button>
          </section>

          {renderTrafficChart()}

          {/* Quick Pricing Pill */}
          <button
            type="button"
            onClick={() => switchView("settings")}
            className="glass-panel flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left transition hover:border-emerald-400/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                <DollarSign className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">Live Pricing</p>
                <p className="text-[11px] text-slate-400">
                  Single <strong className="text-emerald-300">${singlePriceInput}</strong> · Bundle{" "}
                  <strong className="text-amber-300">${bundlePriceInput}</strong>
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>

          {/* Recent Orders Preview */}
          <section className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent Orders</h2>
              <button
                type="button"
                onClick={() => switchView("orders")}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-cyan-300 hover:underline"
              >
                See all
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {(stats?.orders || []).length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No orders yet — new orders will appear here and in Telegram!
                </p>
              ) : (
                (stats?.orders || []).slice(0, 3).map(renderOrderCard)
              )}
            </div>
          </section>
        </div>
      )}

      {/* VIEW 2: ORDERS & MESSAGES */}
      {view === "orders" && (
        <section className="glass-panel mt-4 min-w-0 rounded-2xl p-4 sm:p-5">
          {/* Sub-tab toggle: Orders | Messages */}
          <div className="mb-4 flex gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setOrdersSubTab("orders")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                ordersSubTab === "orders"
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Orders ({stats?.summary.totalOrders || 0})</span>
            </button>
            <button
              type="button"
              onClick={() => setOrdersSubTab("messages")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                ordersSubTab === "messages"
                  ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Messages ({stats?.messages?.length || 0})</span>
            </button>
          </div>

          {ordersSubTab === "orders" ? (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "paid", "pending", "failed"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatusFilter(st);
                        void loadStats({ status: st });
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition ${
                        statusFilter === st
                          ? "bg-indigo-500 text-white"
                          : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void loadStats({ q: searchQuery });
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Order ID, email, template..."
                      className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/20"
                  >
                    Go
                  </button>
                </form>
              </div>

              <div className="mt-4 space-y-2.5">
                {(stats?.orders || []).length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No matching orders found yet.
                  </p>
                ) : (
                  (stats?.orders || []).map(renderOrderCard)
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {(stats?.messages || []).length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No support messages yet.
                </p>
              ) : (
                (stats?.messages || []).map((msg) => (
                  <div
                    key={msg.id}
                    className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-white">{msg.name}</p>
                          <span className="rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                            {msg.topic}
                          </span>
                        </div>
                        <p className="mt-0.5 break-all text-xs text-slate-400">
                          {msg.email} · {formatUtcDate(msg.created_at)}
                        </p>
                        {msg.order_id && (
                          <p className="mt-1 text-[11px] text-amber-300">
                            Order: <code>{msg.order_id}</code>
                          </p>
                        )}
                      </div>
                      <a
                        href={`mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(
                          `Re: ${msg.topic} — PixelMart`
                        )}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:brightness-110"
                      >
                        <Mail className="h-3 w-3" />
                        Reply
                      </a>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-950/50 p-3 text-xs leading-relaxed text-slate-200">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      )}

      {/* VIEW 3: TRAFFIC */}
      {view === "traffic" && (
        <div className="mt-4 space-y-4">
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-slate-400">Unique Today</p>
              <p className="mt-1.5 text-2xl font-bold text-white">
                {stats?.traffic.uniqueToday || 0}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-slate-400">Unique (7d)</p>
              <p className="mt-1.5 text-2xl font-bold text-cyan-300">
                {stats?.traffic.unique7d || 0}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-slate-400">Views Today</p>
              <p className="mt-1.5 text-2xl font-bold text-white">
                {stats?.traffic.viewsToday || 0}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-slate-400">Total Views</p>
              <p className="mt-1.5 text-2xl font-bold text-indigo-300">
                {stats?.traffic.viewsTotal || 0}
              </p>
            </div>
          </section>

          {renderTrafficChart()}

          <section className="grid gap-4 md:grid-cols-2">
            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-white">Top Pages (30d)</h3>
              <div className="mt-3 space-y-2">
                {(stats?.topPages || []).length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Traffic will appear here as visitors browse your site.
                  </p>
                ) : (
                  (stats?.topPages || []).map((row) => (
                    <div
                      key={row.path}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <span className="min-w-0 truncate text-slate-200">{row.path}</span>
                      <span className="shrink-0 font-semibold text-cyan-300">{row.views}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-white">Top Templates (30d)</h3>
              <div className="mt-3 space-y-2">
                {(stats?.topTemplates || []).length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Template views & demo clicks will appear here.
                  </p>
                ) : (
                  (stats?.topTemplates || []).map((row) => (
                    <div
                      key={row.slug}
                      className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <Link
                        href={`/templates/${row.slug}`}
                        className="min-w-0 truncate text-slate-200 hover:text-cyan-300"
                      >
                        {row.slug}
                      </Link>
                      <span className="shrink-0 text-slate-300">
                        <strong className="text-indigo-300">{row.views}</strong> views ·{" "}
                        <strong className="text-fuchsia-300">{row.demos}</strong> demos
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 md:col-span-2">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Top Countries (30d)</h3>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {(stats?.countries || []).length === 0 ? (
                  <p className="col-span-full py-4 text-center text-xs text-slate-400">
                    Country data will appear after the first visits on Vercel.
                  </p>
                ) : (
                  (stats?.countries || []).map((c) => (
                    <div
                      key={c.country}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs"
                    >
                      <span className="truncate font-medium text-slate-200">
                        {formatCountryName(c.country)}
                      </span>
                      <span className="shrink-0 font-semibold text-cyan-300">{c.views}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* VIEW 4: SETTINGS */}
      {view === "settings" && (
        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <form
            onSubmit={handleSavePricing}
            className="glass-panel rounded-2xl p-4 sm:p-5 md:col-span-2"
          >
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-white">Live Store Pricing</h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Changes apply immediately to checkout buttons, bundle card, and NOWPayments invoices
              without redeploying.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  Single Template Price (USD)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  max="999"
                  value={singlePriceInput}
                  onChange={(e) => setSinglePriceInput(e.target.value)}
                  required
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  All 177 Bundle Price (USD)
                </span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="9999"
                  value={bundlePriceInput}
                  onChange={(e) => setBundlePriceInput(e.target.value)}
                  required
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/60"
                />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={pricingBusy}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {pricingBusy ? "Saving..." : "Save Prices"}
              </button>
              {pricingMsg && <p className="text-xs text-slate-300">{pricingMsg}</p>}
            </div>
          </form>

          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">Telegram Order Alerts</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Status:{" "}
              {stats?.config?.telegramConfigured ? (
                <span className="font-semibold text-emerald-300">Connected</span>
              ) : (
                <span className="font-semibold text-amber-300">Not configured yet</span>
              )}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Get instant phone alerts on every new order and confirmed payment via{" "}
              <code className="text-cyan-300">@pixelmart_orders_bot</code>.
            </p>
            <button
              type="button"
              onClick={() => void handleTestTelegram()}
              disabled={telegramBusy}
              className="mt-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {telegramBusy ? "Sending..." : "Send Test Alert"}
            </button>
            {telegramMsg && <p className="mt-2 text-xs text-slate-300">{telegramMsg}</p>}
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Install as Mobile App (PWA)</h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
              <li>
                <strong className="text-white">Android (Chrome):</strong> Open{" "}
                <code className="text-cyan-300">www.pixelmart.download/admin</code> → Menu (⋮) →{" "}
                <strong>Add to Home screen</strong> / <strong>Install app</strong>.
              </li>
              <li>
                <strong className="text-white">iPhone (Safari):</strong> Open{" "}
                <code className="text-cyan-300">www.pixelmart.download/admin</code> → Share icon →{" "}
                <strong>Add to Home Screen</strong>.
              </li>
              <li className="pt-1 text-slate-400">
                Analytics DB status:{" "}
                {stats?.config?.analyticsTableReady ? (
                  <span className="text-emerald-300">Ready (`pixamart_pageviews`)</span>
                ) : (
                  <span className="text-amber-300">Pending (`schema.sql`)</span>
                )}
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Admin mobile navigation"
        className="glass-header fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 px-2 pb-[calc(env(safe-area-inset-bottom)+0.4rem)] pt-2 md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchView(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition ${
                  active
                    ? "bg-gradient-to-b from-indigo-500/30 to-cyan-500/20 text-white"
                    : "text-slate-400 active:scale-95"
                }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? "text-cyan-300" : ""}`} />
                  {item.badge !== undefined && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[9px] font-bold text-slate-950">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={active ? "text-white" : "text-slate-400"}>{item.label}</span>
                {active && (
                  <span className="absolute bottom-0.5 h-0.5 w-6 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
