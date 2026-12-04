import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { entryId?: string };
    const entryId = body?.entryId?.trim();
    if (!entryId) {
      return NextResponse.json({ error: "Missing entryId" }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ tracked: false, demoMode: true });
    }

    const { error } = await admin.rpc("increment_product_click", {
      target_slug: entryId,
    });

    if (error) {
      return NextResponse.json({ tracked: false, demoMode: true });
    }

    return NextResponse.json({ tracked: true, demoMode: false });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
