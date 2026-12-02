import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PRODUCT_CATEGORIES } from "@/lib/types";

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base || "product"}-${suffix}`;
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Google before submitting a product." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const websiteUrl = String(body.website_url || "").trim();
  const tagline = String(body.tagline || "").trim();
  const description = String(body.description || "").trim();
  const category = String(body.category || "").trim();
  const founderName = String(body.founder_name || "").trim();
  const founderProfileUrl = body.founder_profile_url
    ? String(body.founder_profile_url).trim()
    : null;
  const logoUrl = body.logo_url ? String(body.logo_url).trim() : null;
  const screenshotUrl = body.screenshot_url
    ? String(body.screenshot_url).trim()
    : null;

  if (!name || !websiteUrl || !tagline || !description || !founderName) {
    return NextResponse.json(
      { error: "All required product fields must be filled." },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(
      websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`
    );
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      throw new Error("Invalid protocol");
    }
  } catch {
    return NextResponse.json(
      { error: "Please provide a valid website URL." },
      { status: 400 }
    );
  }

  const validCategory = PRODUCT_CATEGORIES.includes(
    category as (typeof PRODUCT_CATEGORIES)[number]
  )
    ? category
    : "Other";

  const verificationToken = crypto.randomBytes(16).toString("hex");
  const slug = makeSlug(name);

  const { data, error } = await supabase
    .from("products")
    .insert({
      owner_id: user.id,
      slug,
      name,
      website_url: parsedUrl.toString(),
      tagline: tagline.slice(0, 140),
      description: description.slice(0, 2000),
      category: validCategory,
      logo_url: logoUrl,
      screenshot_url: screenshotUrl,
      founder_name: founderName,
      founder_profile_url: founderProfileUrl,
      verification_token: verificationToken,
      verification_status: "unverified",
      moderation_status: "pending",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}
