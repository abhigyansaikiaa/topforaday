import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { verifyDodoWebhookSignature } from "@/lib/server-auction";

export async function POST(request: Request) {
  const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  const admin = createAdminSupabaseClient();

  if (!webhookSecret || !admin) {
    return NextResponse.json(
      { error: "Dodo Payments webhook not configured" },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const isValid = verifyDodoWebhookSignature({
    rawBody,
    webhookId: request.headers.get("webhook-id"),
    webhookTimestamp: request.headers.get("webhook-timestamp"),
    webhookSignature: request.headers.get("webhook-signature"),
    secret: webhookSecret,
  });

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: {
    type?: string;
    data?: {
      payment_id?: string;
      metadata?: {
        bid_id?: string;
        product_id?: string;
        amount_usd?: string;
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event.type === "payment.succeeded") {
    const meta = event.data?.metadata;
    const bidId = meta?.bid_id;
    const productId = meta?.product_id;
    const amountUsd = Number(meta?.amount_usd);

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
          .update({
            status: "won",
            dodo_payment_id: event.data?.payment_id || null,
          })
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
