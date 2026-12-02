export const SITE_CONFIG = {
  brandName: "TopForADay",
  tagline: "One homepage spotlight, one product, every day.",
  // Configure via NEXT_PUBLIC_CONTACT_EMAIL in .env.local
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "CONTACT_EMAIL_NOT_CONFIGURED",
  get hasConfiguredEmail(): boolean {
    return (
      Boolean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) &&
      process.env.NEXT_PUBLIC_CONTACT_EMAIL !== "CONTACT_EMAIL_NOT_CONFIGURED"
    );
  },
  qrDestinationUrl: process.env.NEXT_PUBLIC_QR_URL || "",
};

export function getMailtoHref(type: "get_started" | "request_demo"): string {
  const to =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@topforaday.example";

  if (type === "get_started") {
    const subject = encodeURIComponent("TopForADay — Getting Started");
    const body = encodeURIComponent(
      `Hello,\n\nI would like to learn more about TopForADay.\n\nProduct:\nRole:\nLink:\n\nPlease contact me with the next steps.`
    );
    return `mailto:${to}?subject=${subject}&body=${body}`;
  }

  const subject = encodeURIComponent("TopForADay — Spotlight Inquiry");
  const body = encodeURIComponent(
    `Hello,\n\nWe would like to learn more about featuring on TopForADay.\n\nProduct:\nRole:\nWebsite:`
  );
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

export interface VerifiedMetricsData {
  dailyReach: string;
  spotlightsRun: string;
  clickThrough: string;
}

export const VERIFIED_METRICS: VerifiedMetricsData | null = null;

export interface ApprovedTestimonial {
  quote: string;
  authorName: string;
  company: string;
  role?: string;
}

export const APPROVED_TESTIMONIAL: ApprovedTestimonial | null = null;
