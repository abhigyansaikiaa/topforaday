import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getClientIp, sha256 } from "@/lib/server-auction";

export async function GET(
  request: Request,
  context: { params: Promise<{ product_id: string }> }
) {
  const { product_id } = await context.params;
  const admin = createAdminSupabaseClient();

  if (!admin) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const { data: product } = await admin
    .from("products")
    .select("id, url")
    .eq("id", product_id)
    .maybeSingle();

  if (!product?.url) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const todayUtc = new Date().toISOString().slice(0, 10);
  const ipHash = sha256(`${getClientIp(request)}:${todayUtc}`);
  const referrer = request.headers.get("referer") || null;

  // Count click once per IP hash per product per UTC day
  await admin.from("clicks").upsert(
    {
      product_id: product.id,
      click_date_utc: todayUtc,
      ip_hash: ipHash,
      referrer,
    },
    { onConflict: "product_id,ip_hash,click_date_utc", ignoreDuplicates: true }
  );

  return NextResponse.redirect(product.url, { status: 302 });
}
