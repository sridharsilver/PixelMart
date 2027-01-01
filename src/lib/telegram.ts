export function isTelegramConfigured(): boolean {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || "").trim();
  return Boolean(token && chatId);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramAlert(message: string): Promise<{ sent: boolean; error?: string }> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) {
    return { sent: false, error: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured." };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      return { sent: false, error: `Telegram HTTP ${res.status}: ${body.slice(0, 160)}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Telegram request failed",
    };
  }
}

export async function notifyNewOrder(input: {
  orderId: string;
  heading: string;
  amountUsd: number;
  email?: string | null;
}): Promise<void> {
  if (!isTelegramConfigured()) return;
  const text = [
    `🛒 <b>New Order Created</b>`,
    `<b>Order:</b> <code>${escapeHtml(input.orderId)}</code>`,
    `<b>Template:</b> ${escapeHtml(input.heading)}`,
    `<b>Amount:</b> $${input.amountUsd.toFixed(2)}`,
    `<b>Email:</b> ${escapeHtml(input.email || "Not provided")}`,
  ].join("\n");
  await sendTelegramAlert(text);
}

export async function notifyOrderPaid(input: {
  orderId: string;
  heading: string;
  amountUsd: number;
  email?: string | null;
}): Promise<void> {
  if (!isTelegramConfigured()) return;
  const text = [
    `✅ <b>Payment Confirmed!</b>`,
    `<b>Order:</b> <code>${escapeHtml(input.orderId)}</code>`,
    `<b>Template:</b> ${escapeHtml(input.heading)}`,
    `<b>Amount:</b> $${input.amountUsd.toFixed(2)}`,
    `<b>Email:</b> ${escapeHtml(input.email || "Not provided")}`,
  ].join("\n");
  await sendTelegramAlert(text);
}

export async function notifyContactMessage(input: {
  name: string;
  email: string;
  orderId?: string | null;
  topic: string;
  message: string;
}): Promise<void> {
  if (!isTelegramConfigured()) return;
  const text = [
    `📩 <b>New Support Message</b>`,
    `<b>From:</b> ${escapeHtml(input.name)} (${escapeHtml(input.email)})`,
    `<b>Topic:</b> ${escapeHtml(input.topic)}`,
    input.orderId ? `<b>Order ID:</b> <code>${escapeHtml(input.orderId)}</code>` : null,
    `<b>Message:</b>\n${escapeHtml(input.message.slice(0, 1000))}`,
  ]
    .filter(Boolean)
    .join("\n");
  await sendTelegramAlert(text);
}
