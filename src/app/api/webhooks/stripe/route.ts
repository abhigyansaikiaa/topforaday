import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { verifyStripeSignature } from "@/lib/server-auction";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = createAdminSupabaseClient();

  if (!webhookSecret || !admin) {
    return NextResponse.json(
      { error: "Stripe webhook not configured" },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!verifyStripeSignature(rawBody, sig, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: {
    type?: string;
    data?: {
      object?: {
        id?: string;
        metadata?: {
          bid_id?: string;
          product_id?: string;
          amount_usd?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Winner completed the midnight Pay Now Checkout session
  if (event.type === "checkout.session.completed") {
    const session = event.data?.object;
    const bidId = session?.metadata?.bid_id;
    const productId = session?.metadata?.product_id;
    const amountUsd = Number(session?.metadata?.amount_usd);

    if (bidId && productId && Number.isInteger(amountUsd)) {
      const { data: bid } = await admin
        .from("bids")
        .select("id, auction_id, status")
        .eq("id", bidId)
        .maybeSingle();

      if (bid && bid.status === "winning") {
        const nowIso = new Date().toISOString();
        await admin
          .from("bids")
          .update({ status: "won" })
          .eq("id", bid.id);

        if (bid.auction_id) {
          await admin
            .from("auctions")
            .update({ winner_bid_id: bid.id })
            .eq("id", bid.auction_id);
        }

        const { data: auction } = bid.auction_id
          ? await admin
              .from("auctions")
              .select("date_utc")
              .eq("id", bid.auction_id)
              .maybeSingle()
          : { data: null };

        const { count: realClicks } = await admin
          .from("clicks")
          .select("id", { count: "exact", head: true })
          .eq("product_id", productId);

        await admin.from("winners").upsert(
          {
            product_id: productId,
            winning_amount: amountUsd,
            date_utc:
              auction?.date_utc || new Date().toISOString().slice(0, 10),
            clicks: realClicks ?? 0,
            paid_at: nowIso,
          },
          { onConflict: "date_utc" }
        );
      }
    }
  }

  return NextResponse.json({ received: true });
}
