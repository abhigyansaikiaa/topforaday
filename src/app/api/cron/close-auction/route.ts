import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  createWinnerCheckoutSession,
  sendResendEmail,
} from "@/lib/server-auction";

async function runMidnightClose() {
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

  // 1. Lock new bids
  await admin
    .from("auctions")
    .update({ status: "closed" })
    .eq("id", openAuction.id);

  // 2. Sort valid bids: highest amount first, earliest created_at wins ties
  const { data: validBids } = await admin
    .from("bids")
    .select(
      "id, product_id, bidder_email, amount_usd, stripe_customer_id, products(name)"
    )
    .eq("auction_id", openAuction.id)
    .eq("status", "open")
    .eq("otp_verified", true)
    .eq("card_on_file", true)
    .order("amount_usd", { ascending: false })
    .order("created_at", { ascending: true });

  if (!validBids || validBids.length === 0) {
    await admin.from("cron_runs").insert({
      date_utc: openAuction.date_utc,
      winning_amount: 0,
      payment_status: "no_bids",
      status: "no_bids",
    });

    await admin
      .from("auctions")
      .upsert(
        { date_utc: todayUtc, status: "open", total_bids: 0 },
        { onConflict: "date_utc", ignoreDuplicates: true }
      );

    return { ok: true, status: "no_bids", dateUtc: openAuction.date_utc };
  }

  const winner = validBids[0];
  const losers = validBids.slice(1);
  const winnerProd = Array.isArray(winner.products)
    ? winner.products[0]
    : winner.products;
  const productName = winnerProd?.name || "Your product";

  // 3. Create 1-hour Stripe Checkout session for winner (no hold was taken)
  const checkout = await createWinnerCheckoutSession({
    bidId: winner.id,
    productId: winner.product_id,
    productName,
    email: winner.bidder_email,
    amountUsd: winner.amount_usd,
    customerId: winner.stripe_customer_id,
  });

  if (!checkout.ok || !checkout.checkoutUrl || !checkout.sessionId) {
    throw new Error(`Checkout creation failed: ${checkout.error}`);
  }

  const deadlineIso = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  await admin
    .from("bids")
    .update({
      status: "winning",
      stripe_checkout_session_id: checkout.sessionId,
      payment_deadline_at: deadlineIso,
      attempt_number: 1,
    })
    .eq("id", winner.id);

  // 4. Send Pay Now email to winner with 1-hour deadline
  await sendResendEmail({
    to: winner.bidder_email,
    subject: `You won Top for a day — Pay $${winner.amount_usd} now to go live`,
    text: `Congratulations! ${productName} won the ${openAuction.date_utc} auction at $${winner.amount_usd}.\n\nPay within 1 hour to go live on the homepage for 24 hours:\n${checkout.checkoutUrl}\n\nIf unpaid after 1 hour, the spot passes to the #2 bidder.`,
    html: `<p>Congratulations! <strong>${productName}</strong> won the ${openAuction.date_utc} auction at <strong>$${winner.amount_usd}</strong>.</p><p>You have <strong>1 hour</strong> to complete payment and go live for 24 hours:</p><p><a href="${checkout.checkoutUrl}" style="display:inline-block;padding:12px 24px;background:#e06d3b;color:#ffffff;text-decoration:none;border-radius:9999px;font-weight:600;">Pay Now ($${winner.amount_usd})</a></p><p>If unpaid within 1 hour, the spot moves to the #2 bidder.</p>`,
  });

  // 5. Mark losers & notify them they pay nothing (keep them 'lost' only if they aren't #2/#3 fallback, or keep runner-ups eligible? Keep #2/#3 as 'open' until winner pays, notify #4+ as 'lost')
  const runnersUpCount = 2; // #2 and #3 remain eligible for 1-hour fallback (max 3 tries total)
  const definiteLosers = losers.slice(runnersUpCount);
  for (const loser of definiteLosers) {
    await admin.from("bids").update({ status: "lost" }).eq("id", loser.id);
    await sendResendEmail({
      to: loser.bidder_email,
      subject: "You were outbid — you pay nothing",
      text: `Your $${loser.amount_usd} bid for Top for a day (${openAuction.date_utc}) was outbid. No money was held or charged — you pay nothing.`,
    });
  }

  // 6. Open fresh auction for the new UTC day at $1 minimum
  await admin
    .from("auctions")
    .upsert(
      { date_utc: todayUtc, status: "open", total_bids: 0 },
      { onConflict: "date_utc", ignoreDuplicates: true }
    );

  await admin.from("cron_runs").insert({
    date_utc: openAuction.date_utc,
    winner_product_id: winner.product_id,
    winning_amount: winner.amount_usd,
    payment_status: "awaiting_winner_payment",
    status: "success",
  });

  return {
    ok: true,
    status: "success",
    dateUtc: openAuction.date_utc,
    winnerBidId: winner.id,
    winningAmount: winner.amount_usd,
  };
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runMidnightClose();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown cron error";
    const admin = createAdminSupabaseClient();
    if (admin) {
      await admin.from("cron_runs").insert({
        date_utc: new Date().toISOString().slice(0, 10),
        payment_status: "failed",
        status: "failed",
        error_message: message,
      });
    }
    const alertEmail = process.env.ADMIN_ALERT_EMAIL;
    if (alertEmail) {
      await sendResendEmail({
        to: alertEmail,
        subject: "Top for a day midnight cron failed",
        text: `The midnight UTC auction close failed:\n\n${message}`,
      });
    }
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
