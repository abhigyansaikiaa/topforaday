import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getClientIp, sha256 } from "@/lib/server-auction";

export async function GET(request: Request) {
  const admin = createAdminSupabaseClient();
  const stripeLive = Boolean(process.env.STRIPE_SECRET_KEY);
  const resendLive = Boolean(process.env.RESEND_API_KEY);

  if (!admin || !stripeLive || !resendLive) {
    return NextResponse.json({
      liveMode: false,
      paymentsLive: false,
    });
  }

  const todayUtc = new Date().toISOString().slice(0, 10);

  // Track unique daily visitor (IP + UA hash)
  const ip = getClientIp(request);
  const ua = request.headers.get("user-agent") || "";
  const visitorHash = sha256(`${ip}:${ua}:${todayUtc}`);
  await admin
    .from("daily_visitors")
    .upsert(
      { visit_date: todayUtc, visitor_hash: visitorHash },
      { onConflict: "visit_date,visitor_hash", ignoreDuplicates: true }
    );

  // Ensure today's auction exists
  let { data: auction } = await admin
    .from("auctions")
    .select("id, date_utc, status, total_bids")
    .eq("date_utc", todayUtc)
    .maybeSingle();

  if (!auction) {
    const inserted = await admin
      .from("auctions")
      .insert({ date_utc: todayUtc, status: "open", total_bids: 0 })
      .select("id, date_utc, status, total_bids")
      .single();
    auction = inserted.data;
  }

  // Sort by highest amount first, earliest created_at wins ties (first come wins)
  const [{ data: openBids }, { data: winners }, { count: visitorsToday }] =
    await Promise.all([
      auction
        ? admin
            .from("bids")
            .select(
              "id, amount_usd, created_at, product_id, products(id, name, url, pitch, category)"
            )
            .eq("auction_id", auction.id)
            .eq("status", "open")
            .eq("otp_verified", true)
            .eq("card_on_file", true)
            .order("amount_usd", { ascending: false })
            .order("created_at", { ascending: true })
        : Promise.resolve({ data: [] }),
      admin
        .from("winners")
        .select("date_utc, winning_amount, clicks, paid_at, products(name)")
        .not("paid_at", "is", null)
        .order("date_utc", { ascending: false })
        .limit(10),
      admin
        .from("daily_visitors")
        .select("id", { count: "exact", head: true })
        .eq("visit_date", todayUtc),
    ]);

  const productIds = (openBids || [])
    .map((b) => b.product_id)
    .filter(Boolean);
  const clickCounts: Record<string, number> = {};
  if (productIds.length > 0) {
    const { data: clicks } = await admin
      .from("clicks")
      .select("product_id")
      .in("product_id", productIds);
    for (const c of clicks || []) {
      clickCounts[c.product_id] = (clickCounts[c.product_id] || 0) + 1;
    }
  }

  return NextResponse.json({
    liveMode: true,
    paymentsLive: true,
    dateUtc: todayUtc,
    visitorsToday: visitorsToday ?? 0,
    bids: (openBids || []).map((b) => {
      const prod = Array.isArray(b.products) ? b.products[0] : b.products;
      return {
        id: b.id,
        productId: b.product_id,
        name: prod?.name || "Product",
        url: prod?.url || "",
        pitch: prod?.pitch || "",
        category: prod?.category || "Other",
        amount: b.amount_usd,
        createdAt: b.created_at,
        clicks: clickCounts[b.product_id] || 0,
      };
    }),
    winners: (winners || []).map((w) => {
      const prod = Array.isArray(w.products) ? w.products[0] : w.products;
      return {
        date: w.date_utc,
        name: prod?.name || "Winner",
        bid: w.winning_amount,
        clicks: w.clicks,
      };
    }),
  });
}
