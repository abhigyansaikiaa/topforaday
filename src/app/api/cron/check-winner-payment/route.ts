import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  createDodoWinnerCheckout,
  sendResendEmail,
} from "@/lib/server-auction";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  if (!admin || !process.env.DODO_PAYMENTS_API_KEY) {
    return NextResponse.json({ ok: false, liveMode: false });
  }

  const nowIso = new Date().toISOString();
  const { data: expiredWinning } = await admin
    .from("bids")
    .select("id, auction_id, bidder_email, amount_usd, attempt_number")
    .eq("status", "winning")
    .lt("payment_deadline_at", nowIso)
    .limit(1)
    .maybeSingle();

  if (!expiredWinning) {
    return NextResponse.json({ ok: true, message: "No expired winner bids." });
  }

  await admin
    .from("bids")
    .update({ status: "unpaid" })
    .eq("id", expiredWinning.id);

  const nextAttempt = (expiredWinning.attempt_number || 1) + 1;
  if (nextAttempt > 3) {
    const { data: remaining } = await admin
      .from("bids")
      .select("id, bidder_email")
      .eq("auction_id", expiredWinning.auction_id)
      .eq("status", "open");

    for (const r of remaining || []) {
      await admin.from("bids").update({ status: "lost" }).eq("id", r.id);
      await sendResendEmail({
        to: r.bidder_email,
        subject: "Auction closed — you pay nothing",
        text: "The daily auction has closed without payment. No money was charged.",
      });
    }

    return NextResponse.json({ ok: true, status: "exhausted_3_tries" });
  }

  const { data: runnerUp } = await admin
    .from("bids")
    .select("id, product_id, bidder_email, amount_usd, products(name)")
    .eq("auction_id", expiredWinning.auction_id)
    .eq("status", "open")
    .eq("otp_verified", true)
    .order("amount_usd", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!runnerUp) {
    return NextResponse.json({ ok: true, message: "No runner-up available." });
  }

  const prod = Array.isArray(runnerUp.products)
    ? runnerUp.products[0]
    : runnerUp.products;
  const productName = prod?.name || "Your product";

  const checkout = await createDodoWinnerCheckout({
    bidId: runnerUp.id,
    productId: runnerUp.product_id,
    productName,
    email: runnerUp.bidder_email,
    amountUsd: runnerUp.amount_usd,
  });

  if (!checkout.ok || !checkout.checkoutUrl) {
    return NextResponse.json(
      { ok: false, error: checkout.error },
      { status: 502 }
    );
  }

  const deadlineIso = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await admin
    .from("bids")
    .update({
      status: "winning",
      dodo_checkout_session_id: checkout.sessionId || null,
      payment_deadline_at: deadlineIso,
      attempt_number: nextAttempt,
    })
    .eq("id", runnerUp.id);

  await sendResendEmail({
    to: runnerUp.bidder_email,
    subject: `You won Top for a day — Pay $${runnerUp.amount_usd} now to go live`,
    text: `The previous winner did not pay in time, so ${productName} is now the winner at $${runnerUp.amount_usd}.\n\nPay within 1 hour via Dodo Payments to go live:\n${checkout.checkoutUrl}`,
    html: `<p>The previous winner did not pay in time, so <strong>${productName}</strong> is now the winner at <strong>$${runnerUp.amount_usd}</strong>.</p><p>Pay within <strong>1 hour</strong> via Dodo Payments to go live:</p><p><a href="${checkout.checkoutUrl}" style="display:inline-block;padding:12px 24px;background:#e06d3b;color:#ffffff;text-decoration:none;border-radius:9999px;font-weight:600;">Pay Now ($${runnerUp.amount_usd})</a></p>`,
  });

  return NextResponse.json({
    ok: true,
    promotedBidId: runnerUp.id,
    attempt: nextAttempt,
  });
}
