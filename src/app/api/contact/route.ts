import { NextResponse } from "next/server";
import { createContactMessage, isD1Configured } from "@/lib/d1";
import { notifyContactMessage } from "@/lib/telegram";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      orderId?: string;
      topic?: string;
      message?: string;
      website?: string; // honeypot
    };

    // Silently ignore spam bots filling hidden honeypot field
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const orderId = (body.orderId || "").trim() || null;
    const topic = (body.topic || "General").trim();
    const message = (body.message || "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!message || message.length < 10) {
      return NextResponse.json(
        { error: "Please write a message (at least 10 characters)." },
        { status: 400 }
      );
    }

    if (isD1Configured()) {
      await createContactMessage({ name, email, orderId, topic, message });
    }

    await notifyContactMessage({ name, email, orderId, topic, message });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again." },
      { status: 500 }
    );
  }
}
