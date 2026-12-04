import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendResendEmail, sha256 } from "@/lib/server-auction";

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

    const admin = createAdminSupabaseClient();
    const resendKey = process.env.RESEND_API_KEY;

    // Demo fallback when backend/email provider are not yet configured
    if (!admin || !resendKey) {
      const demoCode = String(crypto.randomInt(100000, 1000000));
      return NextResponse.json({
        sent: true,
        demoMode: true,
        demoCode,
      });
    }

    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();

    // Check active lockout (30 min after 5 wrong attempts)
    const { data: latestOtp } = await admin
      .from("email_otps")
      .select("locked_until")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (
      latestOtp?.locked_until &&
      new Date(latestOtp.locked_until).getTime() > now.getTime()
    ) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Try again in 30 minutes." },
        { status: 429 }
      );
    }

    // Rate limit: 3 OTP requests per email per hour
    const { count: recentCount } = await admin
      .from("email_otps")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .gte("created_at", oneHourAgo);

    if ((recentCount ?? 0) >= 3) {
      return NextResponse.json(
        { error: "OTP limit reached (3 per hour). Please try again later." },
        { status: 429 }
      );
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = sha256(`${email}:${code}`);
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

    const { error: insertError } = await admin.from("email_otps").insert({
      email,
      code_hash: codeHash,
      expires_at: expiresAt,
    });

    if (insertError) {
      return NextResponse.json(
        { error: "Could not store OTP verification." },
        { status: 500 }
      );
    }

    const emailResult = await sendResendEmail({
      to: email,
      subject: "Your Top for a day code",
      text: `Your Top for a day verification code is: ${code}\n\nThis code expires in 10 minutes. Never share it with anyone.`,
    });

    if (!emailResult.ok) {
      return NextResponse.json(
        { error: "Failed to send OTP email." },
        { status: 502 }
      );
    }

    return NextResponse.json({ sent: true, demoMode: false });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
