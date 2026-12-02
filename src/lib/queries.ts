import { createAdminSupabaseClient } from "./supabase/admin";
import { createServerSupabaseClient } from "./supabase/server";
import {
  ActivityEvent,
  PRODUCT_CATEGORIES,
  Product,
  RoadToAuctionMetrics,
} from "./types";

export async function getRoadToAuctionMetrics(): Promise<RoadToAuctionMetrics> {
  const admin = createAdminSupabaseClient();
  const supabase = admin ?? (await createServerSupabaseClient());

  if (!supabase) {
    return {
      configured: false,
      verifiedFounders: 0,
      founderTarget: 30,
      dailyVisitors: 0,
      dailyVisitorsTarget: 5000,
      auctionsEnabled: false,
    };
  }

  const todayUtc = new Date().toISOString().slice(0, 10);

  const [settingsRes, foundersRes, visitorsRes] = await Promise.all([
    supabase
      .from("platform_settings")
      .select("founder_target, daily_visitors_target, auctions_enabled")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("is_verified_founder", true),
    supabase
      .from("daily_visitors")
      .select("id", { count: "exact", head: true })
      .eq("visit_date", todayUtc),
  ]);

  const founderTarget = settingsRes.data?.founder_target ?? 30;
  const dailyVisitorsTarget = settingsRes.data?.daily_visitors_target ?? 5000;
  const verifiedFounders = foundersRes.count ?? 0;
  const dailyVisitors = visitorsRes.count ?? 0;
  const auctionsEnabled =
    Boolean(settingsRes.data?.auctions_enabled) &&
    verifiedFounders >= founderTarget &&
    dailyVisitors >= dailyVisitorsTarget;

  return {
    configured: true,
    verifiedFounders,
    founderTarget,
    dailyVisitors,
    dailyVisitorsTarget,
    auctionsEnabled,
  };
}

export async function getTodaysFeaturedProduct(): Promise<Product | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const todayUtc = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .eq("featured_date", todayUtc)
    .limit(1)
    .maybeSingle();

  return (data as Product | null) ?? null;
}

export async function getApprovedProducts(): Promise<Product[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .order("created_at", { ascending: false })
    .limit(100);

  return (data as Product[] | null) ?? [];
}

export async function getProductsByCategory(
  category: string
): Promise<Product[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .eq("category", category)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data as Product[] | null) ?? [];
}

export function computeCategoryCounts(
  products: Product[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const cat of PRODUCT_CATEGORIES) {
    counts[cat] = 0;
  }
  for (const p of products) {
    if (counts[p.category] !== undefined) {
      counts[p.category] += 1;
    } else {
      counts.Other = (counts.Other ?? 0) + 1;
    }
  }
  return counts;
}

export function deriveRecentActivity(products: Product[]): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  for (const p of products.slice(0, 12)) {
    if (p.featured_date) {
      events.push({
        id: `${p.id}-featured`,
        productName: p.name,
        productSlug: p.slug,
        logoUrl: p.logo_url,
        type: "featured",
        label: "Featured on homepage",
        timestamp: p.featured_date,
      });
    } else if (p.updated_at && p.updated_at !== p.created_at) {
      events.push({
        id: `${p.id}-updated`,
        productName: p.name,
        productSlug: p.slug,
        logoUrl: p.logo_url,
        type: "updated",
        label: "Listing updated",
        timestamp: p.updated_at,
      });
    } else {
      events.push({
        id: `${p.id}-approved`,
        productName: p.name,
        productSlug: p.slug,
        logoUrl: p.logo_url,
        type: "approved",
        label: "Approved & listed",
        timestamp: p.created_at,
      });
    }
  }

  return events
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 8);
}

export async function getRecentlyFeaturedProducts(
  limit = 24
): Promise<Product[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .not("featured_date", "is", null)
    .order("featured_date", { ascending: false })
    .limit(limit);

  return (data as Product[] | null) ?? [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .maybeSingle();

  return (data as Product | null) ?? null;
}

export async function getRelatedProducts(
  category: string,
  excludeId: string,
  limit = 3
): Promise<Product[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("moderation_status", "approved")
    .eq("verification_status", "verified")
    .eq("category", category)
    .neq("id", excludeId)
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data as Product[] | null) ?? [];
}
