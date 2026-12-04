import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  createStripeManualHold,
  getClientIp,
  hasHtmlOrScript,
  sha256,
  validateLiveProductUrl,
} from "@/lib/server-auction";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      url?: string;
      pitch?: string;
      email?: string;
      category?: string;
      amount?: number;
      otpId?: string;
    };

    const name = body?.name?.trim() ?? "";
    const url = body?.url?.trim() ?? "";
    const pitch = body?.pitch?.trim() ?? "";
    const email = body?.email?.trim().toLowerCase() ?? "";
    const category = body?.category?.trim() || "Other";
    const amount = Number(body?.amount);

    if (
      name.length < 2 ||
      name.length > 60 ||
      hasHtmlOrScript(name) ||
      pitch.length < 4 ||
      pitch.length > 140 ||
      hasHtmlOrScript(pitch)
    ) {
      return NextResponse.json(
        {
          error:
            "Product name (2-60 chars) and pitch (4-140 chars) must be plain text.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email is required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(amount) || amount < 1 || amount > 10_000) {
      return NextResponse.json(
        { error: "Bid must be a whole dollar amount between $1 and $10,000." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!admin || !stripeKey) {
      return NextResponse.json(
        { error: "Demo mode: live payments are not configured yet.", demoMode: true },
        { status: 503 }
      );
    }

    // 1. Verify OTP was completed for this email and not yet used
    const { data: otpRow } = await admin
      .from("email_otps")
      .select("id, verified_at, used_at, expires_at")
      .eq("email", email)
      .not("verified_at", "is", null)
      .is("used_at", null)
      .order("verified_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!otpRow || new Date(otpRow.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Email OTP verification is required before bidding." },
        { status: 403 }
      );
    }

    // 2. Rate limits: 1 bid per 10 seconds per IP, 5 bids per email per day
    const ipHash = sha256(getClientIp(request));
    const tenSecondsAgo = new Date(Date.now() - 10_000).toISOString();
    const startOfDayUtc = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;

    const [{ count: recentIpBids }, { count: dailyEmailBids }] =
      await Promise.all([
        admin
          .from("bids")
          .select("id", { count: "exact", head: true })
          .eq("ip_hash", ipHash)
          .gte("created_at", tenSecondsAgo),
        admin
          .from("bids")
          .select("id", { count: "exact", head: true })
          .eq("bidder_email", email)
          .gte("created_at", startOfDayUtc),
      ]);

    if ((recentIpBids ?? 0) >= 1) {
      return NextResponse.json(
        { error: "Rate limit: wait 10 seconds between bids." },
        { status: 429 }
      );
    }

    if ((dailyEmailBids ?? 0) >= 5) {
      return NextResponse.json(
        { error: "Daily limit reached: max 5 bids per email per day." },
        { status: 429 }
      );
    }

    // 3. Validate product URL returns HTTP 200
    const urlCheck = await validateLiveProductUrl(url);
    if (!urlCheck.ok || !urlCheck.normalizedUrl) {
      return NextResponse.json(
        { error: urlCheck.error || "Invalid product URL." },
        { status: 400 }
      );
    }

    // 4. Load today's open auction and check current highest bid
    const todayUtc = new Date().toISOString().slice(0, 10);
    let { data: auction } = await admin
      .from("auctions")
      .select("id, status")
      .eq("date_utc", todayUtc)
      .maybeSingle();

    if (!auction) {
      const created = await admin
        .from("auctions")
        .insert({ date_utc: todayUtc, status: "open", total_bids: 0 })
        .select("id, status")
        .single();
      auction = created.data;
    }

    if (!auction || auction.status !== "open") {
      return NextResponse.json(
        { error: "Today's auction is closed." },
        { status: 400 }
      );
    }

    const { data: topBid } = await admin
      .from("bids")
      .select("amount_usd")
      .eq("auction_id", auction.id)
      .eq("status", "held")
      .eq("otp_verified", true)
      .order("amount_usd", { ascending: false })
      .limit(1)
      .maybeSingle();

    const minRequired = (topBid?.amount_usd ?? 0) + 1;
    if (amount < minRequired) {
      return NextResponse.json(
        { error: `Minimum valid bid is $${minRequired}.` },
        { status: 400 }
      );
    }

    // 5. Insert product & create Stripe manual-capture PaymentIntent
    const { data: product, error: prodError } = await admin
      .from("products")
      .insert({
        name,
        url: urlCheck.normalizedUrl,
        pitch,
        email,
        category,
      })
      .select("id")
      .single();

    if (prodError || !product) {
      return NextResponse.json(
        { error: "Failed to save product." },
        { status: 500 }
      );
    }

    const hold = await createStripeManualHold({
      amountUsd: amount,
      email,
      productId: product.id,
      auctionId: auction.id,
      productName: name,
    });

    if (!hold.ok || !hold.paymentIntentId || !hold.clientSecret) {
      return NextResponse.json(
        { error: hold.error || "Payment hold failed." },
        { status: 502 }
      );
    }

    // Mark OTP as used and insert pending/lost-until-webhook bid?
    // Per security rule "No payment, no bid": Stripe webhook inserts/activates the held bid!
    await admin
      .from("email_otps")
      .update({ used_at: new Date().toISOString() })
      .eq("id", otpRow.id);

    return NextResponse.json({
      paymentIntentId: hold.paymentIntentId,
      clientSecret: hold.clientSecret,
      productId: product.id,
      auctionId: auction.id,
    });
  } catch {
    return NextResponse.json({ error: "Invalid bid request." }, { status: 400 });
  }
}
