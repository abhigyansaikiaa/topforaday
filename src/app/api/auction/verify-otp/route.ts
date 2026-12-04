import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sha256 } from "@/lib/server-auction";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; code?: string };
    const email = body?.email?.trim().toLowerCase() ?? "";
    const code = body?.code?.trim() ?? "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Enter a valid email and 6-digit code." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ verified: false, demoMode: true });
    }

    const now = new Date();
    const { data: otpRow } = await admin
      .from("email_otps")
      .select("id, code_hash, expires_at, attempts, locked_until, used_at")
      .eq("email", email)
      .is("used_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otpRow) {
      return NextResponse.json(
        { error: "No active OTP found. Request a new code." },
        { status: 400 }
      );
    }

    if (
      otpRow.locked_until &&
      new Date(otpRow.locked_until).getTime() > now.getTime()
    ) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Locked for 30 minutes." },
        { status: 429 }
      );
    }

    if (new Date(otpRow.expires_at).getTime() < now.getTime()) {
      return NextResponse.json(
        { error: "OTP code expired. Request a new 6-digit code." },
        { status: 400 }
      );
    }

    const expectedHash = sha256(`${email}:${code}`);
    if (otpRow.code_hash !== expectedHash) {
      const nextAttempts = (otpRow.attempts || 0) + 1;
      const lockedUntil =
        nextAttempts >= 5
          ? new Date(now.getTime() + 30 * 60 * 1000).toISOString()
          : null;

      await admin
        .from("email_otps")
        .update({ attempts: nextAttempts, locked_until: lockedUntil })
        .eq("id", otpRow.id);

      return NextResponse.json(
        {
          error: lockedUntil
            ? "5 wrong attempts. Locked for 30 minutes."
            : "Incorrect 6-digit code.",
        },
        { status: lockedUntil ? 429 : 400 }
      );
    }

    await admin
      .from("email_otps")
      .update({ verified_at: now.toISOString() })
      .eq("id", otpRow.id);

    return NextResponse.json({ verified: true, otpId: otpRow.id });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
