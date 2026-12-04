import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendResendEmail } from "@/lib/server-auction";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin || !process.env.RESEND_API_KEY) {
    return NextResponse.json({ ok: false, demoMode: true });
  }

  const todayUtc = new Date().toISOString().slice(0, 10);
  const { data: auction } = await admin
    .from("auctions")
    .select("id")
    .eq("date_utc", todayUtc)
    .eq("status", "open")
    .maybeSingle();

  if (!auction) {
    return NextResponse.json({ ok: true, message: "No open auction." });
  }

  const { data: leader } = await admin
    .from("bids")
    .select("bidder_email, amount_usd, products(name)")
    .eq("auction_id", auction.id)
    .eq("status", "open")
    .eq("otp_verified", true)
    .eq("card_on_file", true)
    .order("amount_usd", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!leader) {
    return NextResponse.json({ ok: true, message: "No valid bids yet." });
  }

  const prod = Array.isArray(leader.products)
    ? leader.products[0]
    : leader.products;

  await sendResendEmail({
    to: leader.bidder_email,
    subject: `You are winning — be ready to pay $${leader.amount_usd} at midnight`,
    text: `Your product ${prod?.name || ""} is currently #1 on Top for a day at $${leader.amount_usd}.\n\nIf you stay #1 at 00:00 UTC (in 1 hour), we will email your Pay Now link with a 1-hour deadline to go live for 24 hours.`,
  });

  return NextResponse.json({ ok: true, notified: true });
}
