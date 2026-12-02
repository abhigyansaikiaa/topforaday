import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST() {
  const admin = createAdminSupabaseClient();
  if (!admin) {
    return NextResponse.json({ ok: true, tracked: false });
  }

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  const ua = h.get("user-agent") || "unknown";
  const visitDate = new Date().toISOString().slice(0, 10);

  const visitorHash = crypto
    .createHash("sha256")
    .update(`${visitDate}:${ip}:${ua}`)
    .digest("hex");

  await admin
    .from("daily_visitors")
    .upsert(
      { visit_date: visitDate, visitor_hash: visitorHash },
      { onConflict: "visit_date,visitor_hash", ignoreDuplicates: true }
    );

  return NextResponse.json({ ok: true, tracked: true });
}
