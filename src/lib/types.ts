export type VerificationStatus =
  | "unverified"
  | "pending_review"
  | "verified"
  | "rejected";

export type ModerationStatus = "pending" | "approved" | "rejected";

export type VerificationMethod = "dns_txt" | "meta_tag" | "manual";

export interface Profile {
  id: string;
  email: string;
  google_id: string | null;
  full_name: string | null;
  avatar_url: string | null;
  is_verified_founder: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  website_url: string;
  tagline: string;
  description: string;
  category: string;
  logo_url: string | null;
  screenshot_url: string | null;
  founder_name: string;
  founder_profile_url: string | null;
  verification_token: string;
  verification_method: VerificationMethod | null;
  verification_status: VerificationStatus;
  moderation_status: ModerationStatus;
  moderation_notes: string | null;
  featured_date: string | null;
  clicks_count: number;
  impressions_count: number;
  created_at: string;
  updated_at: string;
}

export interface RoadToAuctionMetrics {
  configured: boolean;
  verifiedFounders: number;
  founderTarget: number;
  dailyVisitors: number;
  dailyVisitorsTarget: number;
  auctionsEnabled: boolean;
}

export interface ActivityEvent {
  id: string;
  productName: string;
  productSlug: string;
  logoUrl: string | null;
  type: "featured" | "approved" | "updated" | "submitted";
  label: string;
  timestamp: string;
}

export const PRODUCT_CATEGORIES = [
  "AI & Automation",
  "Developer Tools",
  "Productivity",
  "Design & Creative",
  "Marketing",
  "Business",
  "Finance",
  "Education",
  "Health & Fitness",
  "Social & Community",
  "E-commerce",
  "Games",
  "Writing",
  "Media & Content",
  "Other",
] as const;

export const CATEGORY_META: Record<
  string,
  { slug: string; description: string }
> = {
  "AI & Automation": {
    slug: "ai-automation",
    description:
      "Independent AI tools, agents, and workflow automation built by solo founders and small teams.",
  },
  "Developer Tools": {
    slug: "developer-tools",
    description:
      "CLIs, SDKs, APIs, testing suites, and infrastructure crafted for engineers.",
  },
  Productivity: {
    slug: "productivity",
    description:
      "Focused tools for tasks, notes, time management, and daily deep work.",
  },
  "Design & Creative": {
    slug: "design-creative",
    description:
      "Design systems, visual editors, typography tools, and creative utilities.",
  },
  Marketing: {
    slug: "marketing",
    description:
      "Analytics, distribution, SEO, and launch tools for independent products.",
  },
  Business: {
    slug: "business",
    description:
      "Operations, CRM, client portals, and lightweight software for running a business.",
  },
  Finance: {
    slug: "finance",
    description:
      "Bookkeeping, invoicing, runway tracking, and personal finance apps.",
  },
  Education: {
    slug: "education",
    description:
      "Interactive learning platforms, study tools, and knowledge-building software.",
  },
  "Health & Fitness": {
    slug: "health-fitness",
    description:
      "Habit trackers, workout logs, mindfulness, and personal wellness products.",
  },
  "Social & Community": {
    slug: "social-community",
    description:
      "Niche communities, discussion spaces, and indie social tools.",
  },
  "E-commerce": {
    slug: "e-commerce",
    description:
      "Storefront tools, digital downloads, checkout helpers, and merchant utilities.",
  },
  Games: {
    slug: "games",
    description:
      "Browser games, indie interactive experiences, and playful experiments.",
  },
  Writing: {
    slug: "writing",
    description:
      "Minimalist editors, publishing platforms, and tools for writers.",
  },
  "Media & Content": {
    slug: "media-content",
    description:
      "Audio, video, podcasting, and content creation tools from indie makers.",
  },
  Other: {
    slug: "other",
    description:
      "Unusual experiments, niche utilities, and products that defy a single category.",
  },
};

export function getCategorySlug(category: string): string {
  return (
    CATEGORY_META[category]?.slug ??
    category.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  );
}

export function getCategoryBySlug(slug: string): string | null {
  for (const [name, meta] of Object.entries(CATEGORY_META)) {
    if (meta.slug === slug) return name;
  }
  return null;
}
