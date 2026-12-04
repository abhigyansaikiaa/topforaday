import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getClientIp,
  hasHtmlOrScript,
  sha256,
  validateLiveProductUrl,
  verifyAndRefundOneDollar,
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
      stripeCustomerId?: string;
      stripePaymentMethodId?: string;
    };

    const name = body?.name?.trim() ?? "";
    const url = body?.url?.trim() ?? "";
    const pitch = body?.pitch?.trim() ?? "";
    const email = body?.email?.trim().toLowerCase() ?? "";
    const category = body?.category?.trim() || "Other";
    const amount = Number(body?.amount);
    const stripeCustomerId = body?.stripeCustomerId?.trim() ?? "";
    const stripePaymentMethodId = body?.stripePaymentMethodId?.trim() ?? "";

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
        {
          error: "Demo mode: live payments are not configured yet.",
          demoMode: true,
        },
        { status: 503 }
      );
    }

    // 1. Require verified OTP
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

    // 2. Require Stripe card on file ($0 SetupIntent + $1 instant-refunded verification)
    if (!stripeCustomerId || !stripePaymentMethodId) {
      return NextResponse.json(
        { error: "Card on file is required before placing a bid." },
        { status: 402 }
      );
    }

    const cardCheck = await verifyAndRefundOneDollar({
      customerId: stripeCustomerId,
      paymentMethodId: stripePaymentMethodId,
    });
    if (!cardCheck.ok) {
      return NextResponse.json(
        { error: cardCheck.error || "Card verification failed." },
        { status: 402 }
      );
    }

    // 3. Rate limits: 1 bid per 10 seconds per IP, 5 bids per email per day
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

    // 4. Validate product URL returns HTTP 200
    const urlCheck = await validateLiveProductUrl(url);
    if (!urlCheck.ok || !urlCheck.normalizedUrl) {
      return NextResponse.json(
        { error: urlCheck.error || "Invalid product URL." },
        { status: 400 }
      );
    }

    // 5. Ensure today's auction is open and bid is at least $1 above current highest
    const todayUtc = new Date().toISOString().slice(0, 10);
    let { data: auction } = await admin
      .from("auctions")
      .select("id, status, total_bids")
      .eq("date_utc", todayUtc)
      .maybeSingle();

    if (!auction) {
      const created = await admin
        .from("auctions")
        .insert({ date_utc: todayUtc, status: "open", total_bids: 0 })
        .select("id, status, total_bids")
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
      .eq("status", "open")
      .eq("otp_verified", true)
      .eq("card_on_file", true)
      .order("amount_usd", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    const minRequired = (topBid?.amount_usd ?? 0) + 1;
    if (amount < minRequired) {
      return NextResponse.json(
        { error: `Minimum valid bid is $${minRequired}.` },
        { status: 400 }
      );
    }

    // 6. Save product + free open bid (no hold; winner pays at midnight UTC)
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

    const { data: bid, error: bidError } = await admin
      .from("bids")
      .insert({
        auction_id: auction.id,
        product_id: product.id,
        bidder_email: email,
        amount_usd: amount,
        status: "open",
        otp_verified: true,
        card_on_file: true,
        stripe_customer_id: stripeCustomerId,
        stripe_payment_method_id: stripePaymentMethodId,
        ip_hash: ipHash,
      })
      .select("id, amount_usd, created_at")
      .single();

    if (bidError || !bid) {
      return NextResponse.json(
        { error: "Failed to record bid." },
        { status: 500 }
      );
    }

    await Promise.all([
      admin
        .from("email_otps")
        .update({ used_at: new Date().toISOString() })
        .eq("id", otpRow.id),
      admin
        .from("auctions")
        .update({ total_bids: (auction.total_bids || 0) + 1 })
        .eq("id", auction.id),
    ]);

    return NextResponse.json({
      ok: true,
      bidId: bid.id,
      productId: product.id,
      amount: bid.amount_usd,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid bid request." },
      { status: 400 }
    );
  }
}
