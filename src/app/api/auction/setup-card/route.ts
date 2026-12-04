import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createStripeCardSetup } from "@/lib/server-auction";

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
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!admin || !stripeKey) {
      return NextResponse.json(
        { error: "Stripe card setup is not configured.", demoMode: true },
        { status: 503 }
      );
    }

    // Require verified OTP before setting up card on file
    const { data: otpRow } = await admin
      .from("email_otps")
      .select("id, verified_at, expires_at")
      .eq("email", email)
      .not("verified_at", "is", null)
      .is("used_at", null)
      .order("verified_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otpRow || new Date(otpRow.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Verify your email OTP before adding a card." },
        { status: 403 }
      );
    }

    const setup = await createStripeCardSetup(email);
    if (!setup.ok) {
      return NextResponse.json(
        { error: setup.error || "Failed to initialize card setup." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      customerId: setup.customerId,
      setupIntentId: setup.setupIntentId,
      clientSecret: setup.clientSecret,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
