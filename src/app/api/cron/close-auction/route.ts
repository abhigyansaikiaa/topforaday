import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  cancelOrRefundStripePaymentIntent,
  captureStripePaymentIntent,
  sendResendEmail,
} from "@/lib/server-auction";

async function runMidnightSettlement() {
  const admin = createAdminSupabaseClient();
  const stripeKey = process.env.STRIPE_SECRET_KEY;

  if (!admin || !stripeKey) {
    return {
      ok: false,
      demoMode: true,
      message:
        "Midnight UTC settlement skipped: configure SUPABASE_URL, SUPABASE_SERVICE_KEY, and STRIPE_SECRET_KEY.",
    };
  }

  // Settle the UTC day that just ended (or currently open auction prior to todayUtc)
  const now = new Date();
  const todayUtc = now.toISOString().slice(0, 10);
  const yesterdayUtc = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data: openAuction } = await admin
    .from("auctions")
    .select("id, date_utc, status")
    .in("date_utc", [yesterdayUtc, todayUtc])
    .eq("status", "open")
    .order("date_utc", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!openAuction) {
    return { ok: true, message: "No open auction to close." };
  }

  // 1. Lock new bids by closing the auction
  await admin
    .from("auctions")
    .update({ status: "closed" })
    .eq("id", openAuction.id);

  // 2. Fetch valid held + OTP-verified bids ordered by highest amount, newest first for ties
  const { data: validBids } = await admin
    .from("bids")
    .select("id, product_id, bidder_email, amount_usd, stripe_payment_intent_id")
    .eq("auction_id", openAuction.id)
    .eq("status", "held")
    .eq("otp_verified", true)
    .order("amount_usd", { ascending: false })
    .order("created_at", { ascending: false });

  if (!validBids || validBids.length === 0) {
    await admin.from("cron_runs").insert({
      date_utc: openAuction.date_utc,
      winning_amount: 0,
      refund_count: 0,
      status: "no_bids",
    });

    // Open fresh auction for today
    await admin
      .from("auctions")
      .upsert(
        { date_utc: todayUtc, status: "open", total_bids: 0 },
        { onConflict: "date_utc", ignoreDuplicates: true }
      );

    return { ok: true, status: "no_bids", dateUtc: openAuction.date_utc };
  }

  const winnerBid = validBids[0];
  const losingBids = validBids.slice(1);

  // 3. Capture winner's Stripe payment
  if (winnerBid.stripe_payment_intent_id) {
    const capture = await captureStripePaymentIntent(
      winnerBid.stripe_payment_intent_id
    );
    if (!capture.ok) {
      throw new Error(`Winner capture failed: ${capture.error}`);
    }
  }

  await admin
    .from("bids")
    .update({ status: "won" })
    .eq("id", winnerBid.id);

  await admin
    .from("auctions")
    .update({ winner_bid_id: winnerBid.id })
    .eq("id", openAuction.id);

  // 4. Refund/cancel all losing bids in full
  let refundCount = 0;
  for (const loser of losingBids) {
    if (loser.stripe_payment_intent_id) {
      await cancelOrRefundStripePaymentIntent(loser.stripe_payment_intent_id);
    }
    await admin
      .from("bids")
      .update({ status: "refunded" })
      .eq("id", loser.id);
    refundCount++;

    await sendResendEmail({
      to: loser.bidder_email,
      subject: "You were outbid — refunded in full",
      text: `Your $${loser.amount_usd} bid for Top for a day (${openAuction.date_utc}) was outbid. Your payment hold has been released / refunded in full.`,
    });
  }

  // 5. Count real clicks & record winner
  const { count: realClicks } = await admin
    .from("clicks")
    .select("id", { count: "exact", head: true })
    .eq("product_id", winnerBid.product_id);

  await admin.from("winners").upsert(
    {
      product_id: winnerBid.product_id,
      winning_amount: winnerBid.amount_usd,
      date_utc: openAuction.date_utc,
      clicks: realClicks ?? 0,
    },
    { onConflict: "date_utc" }
  );

  // 6. Send winner email
  const { data: winnerProduct } = await admin
    .from("products")
    .select("name, url")
    .eq("id", winnerBid.product_id)
    .maybeSingle();

  await sendResendEmail({
    to: winnerBid.bidder_email,
    subject: "You won Top for a day",
    text: `Congratulations! ${winnerProduct?.name || "Your product"} won the ${openAuction.date_utc} auction at $${winnerBid.amount_usd} and is now featured on the homepage for 24 hours.\n\nLink: ${winnerProduct?.url || "https://topforaday.com"}\nClicks so far: ${realClicks ?? 0}`,
  });

  // 7. Reset auction for the new UTC day at $1 minimum
  await admin
    .from("auctions")
    .upsert(
      { date_utc: todayUtc, status: "open", total_bids: 0 },
      { onConflict: "date_utc", ignoreDuplicates: true }
    );

  await admin.from("cron_runs").insert({
    date_utc: openAuction.date_utc,
    winner_product_id: winnerBid.product_id,
    winning_amount: winnerBid.amount_usd,
    refund_count: refundCount,
    status: "success",
  });

  return {
    ok: true,
    status: "success",
    dateUtc: openAuction.date_utc,
    winningAmount: winnerBid.amount_usd,
    refundCount,
  };
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runMidnightSettlement();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown cron error";
    const admin = createAdminSupabaseClient();
    if (admin) {
      await admin.from("cron_runs").insert({
        date_utc: new Date().toISOString().slice(0, 10),
        status: "failed",
        error_message: message,
      });
    }
    const alertEmail = process.env.ADMIN_ALERT_EMAIL;
    if (alertEmail) {
      await sendResendEmail({
        to: alertEmail,
        subject: "Top for a day midnight cron failed",
        text: `The midnight UTC auction settlement failed:\n\n${message}`,
      });
    }
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
