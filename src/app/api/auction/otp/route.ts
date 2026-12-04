import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = body?.email?.trim().toLowerCase() ?? "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email is required." },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.OTP_FROM_EMAIL || "noreply@topforaday.com";

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: `Your Top for a day verification code: ${code}`,
          text: `Your 6-digit verification code is ${code}. Enter it to place your bid.`,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          { error: "Failed to send verification email." },
          { status: 502 }
        );
      }

      return NextResponse.json({ sent: true, demoMode: false });
    }

    // No email provider configured: return demo code for front-end testing.
    return NextResponse.json({ sent: true, demoMode: true, demoCode: code });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
