import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ ok: true, tracked: false });
  }

  const body = await request.json().catch(() => null);
  const productId = body?.productId;
  const type = body?.type;

  if (!productId || (type !== "click" && type !== "impression")) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const column = type === "click" ? "clicks_count" : "impressions_count";
  const { data: current } = await admin
    .from("products")
    .select(column)
    .eq("id", productId)
    .maybeSingle();

  if (!current) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const currentVal = (current as Record<string, number>)[column] ?? 0;
  await admin
    .from("products")
    .update({ [column]: currentVal + 1 })
    .eq("id", productId);

  return NextResponse.json({ ok: true });
}
