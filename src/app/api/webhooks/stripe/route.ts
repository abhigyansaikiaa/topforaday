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
          product_id?: string;
          auction_id?: string;
          bidder_email?: string;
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

  if (
    event.type === "payment_intent.amount_capturable_updated" ||
    event.type === "payment_intent.succeeded"
  ) {
    const pi = event.data?.object;
    const meta = pi?.metadata;
    if (
      pi?.id &&
      meta?.product_id &&
      meta?.auction_id &&
      meta?.bidder_email &&
      meta?.amount_usd
    ) {
      const amountUsd = Number(meta.amount_usd);
      if (Number.isInteger(amountUsd) && amountUsd >= 1) {
        const { error: insertError } = await admin.from("bids").upsert(
          {
            auction_id: meta.auction_id,
            product_id: meta.product_id,
            bidder_email: meta.bidder_email,
            amount_usd: amountUsd,
            status: "held",
            otp_verified: true,
            stripe_payment_intent_id: pi.id,
          },
          { onConflict: "stripe_payment_intent_id" }
        );

        if (!insertError) {
          const { count } = await admin
            .from("bids")
            .select("id", { count: "exact", head: true })
            .eq("auction_id", meta.auction_id)
            .eq("status", "held");

          await admin
            .from("auctions")
            .update({ total_bids: count ?? 0 })
            .eq("id", meta.auction_id);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
