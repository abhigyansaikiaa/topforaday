import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient, isAdminEmail } from "@/lib/supabase/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  const admin = createAdminSupabaseClient();
  if (!supabase || !admin) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (
    body.moderation_status === "approved" ||
    body.moderation_status === "rejected" ||
    body.moderation_status === "pending"
  ) {
    updates.moderation_status = body.moderation_status;
  }

  if (
    body.verification_status === "verified" ||
    body.verification_status === "rejected"
  ) {
    updates.verification_status = body.verification_status;
  }

  if (typeof body.featured_date === "string" || body.featured_date === null) {
    updates.featured_date = body.featured_date;
  }

  if (typeof body.moderation_notes === "string") {
    updates.moderation_notes = body.moderation_notes.slice(0, 500);
  }

  const { data, error } = await admin
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (body.verification_status === "verified" && data?.owner_id) {
    await admin
      .from("profiles")
      .update({ is_verified_founder: true })
      .eq("id", data.owner_id);
  }

  return NextResponse.json({ product: data });
}
