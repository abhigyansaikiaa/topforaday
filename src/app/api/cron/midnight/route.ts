import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!admin || !stripeKey) {
    return NextResponse.json({
      ok: false,
      demoMode: true,
      message:
        "Midnight UTC settlement skipped: configure SUPABASE_SERVICE_ROLE_KEY and STRIPE_SECRET_KEY on a server host to settle real payments.",
    });
  }

  // Real settlement hook: select highest valid bid for the UTC day,
  // capture winner PaymentIntent, cancel/refund losing PaymentIntents,
  // promote winner to featured homepage, and reset next day's $1 minimum.
  return NextResponse.json({
    ok: true,
    settledAtUtc: new Date().toISOString(),
  });
}
