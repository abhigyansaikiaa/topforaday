import type { Entry } from "@/lib/auction";

export const CATEGORIES = [
  "Productivity",
  "Developer",
  "Marketing",
  "Finance",
  "Analytics",
  "AI",
  "Design",
  "Other",
];

// Demonstration data only — not real products or bids.
export const SAMPLE_ENTRIES: Entry[] = [
  {
    id: "clipnote",
    name: "ClipNote",
    tagline: "Save any video moment as a note",
    description:
      "Highlight a clip, add a thought, and ClipNote turns it into a searchable timestamped note you can share with your team.",
    category: "Productivity",
    domain: "clipnote.app",
    url: "https://clipnote.app",
    listed: "3 hours ago",
    clicks: 1284,
    bid: 47,
    seq: 5,
  },
  {
    id: "pixelledger",
    name: "PixelLedger",
    tagline: "Bookkeeping for indie designers",
    description:
      "Track invoices, expenses and client payments in one tidy ledger built for freelancers who would rather be designing.",
    category: "Finance",
    domain: "pixelledger.io",
    url: "https://pixelledger.io",
    listed: "5 hours ago",
    clicks: 932,
    bid: 39,
    seq: 4,
  },
  {
    id: "draftpulse",
    name: "DraftPulse",
    tagline: "Know which drafts are ready to ship",
    description:
      "DraftPulse scores your blog drafts for clarity and length, then tells you which one to publish next.",
    category: "Marketing",
    domain: "draftpulse.co",
    url: "https://draftpulse.co",
    listed: "7 hours ago",
    clicks: 611,
    bid: 28,
    seq: 3,
  },
  {
    id: "stackbrief",
    name: "StackBrief",
    tagline: "A daily digest of your dev stack",
    description:
      "One short email each morning with releases, breaking changes and security notes for the packages you actually use.",
    category: "Developer",
    domain: "stackbrief.dev",
    url: "https://stackbrief.dev",
    listed: "9 hours ago",
    clicks: 347,
    bid: 15,
    seq: 2,
  },
  {
    id: "tinymetrics",
    name: "TinyMetrics",
    tagline: "Analytics that fit on one screen",
    description:
      "Privacy-friendly website stats with no cookies and no dashboard maze — just the five numbers you check every day.",
    category: "Analytics",
    domain: "tinymetrics.so",
    url: "https://tinymetrics.so",
    listed: "11 hours ago",
    clicks: 158,
    bid: 8,
    seq: 1,
  },
];

export type Activity = {
  id: string;
  product: string;
  amount: number;
  bidder: string;
  at: number;
  rival?: boolean;
};

// `at` is milliseconds relative to page load (negative = before load).
export const SAMPLE_ACTIVITY: Activity[] = [
  { id: "a1", product: "ClipNote", amount: 47, bidder: "maya_k", at: -4 * 60_000 },
  {
    id: "a2",
    product: "PixelLedger",
    amount: 39,
    bidder: "joel.builds",
    at: -11 * 60_000,
  },
  { id: "a3", product: "ClipNote", amount: 32, bidder: "maya_k", at: -26 * 60_000 },
  { id: "a4", product: "DraftPulse", amount: 28, bidder: "rina", at: -48 * 60_000 },
  {
    id: "a5",
    product: "StackBrief",
    amount: 15,
    bidder: "devtom",
    at: -95 * 60_000,
  },
];

export const PAST_WINNERS = [
  { date: "Dec 1, 2026", name: "FormFoundry", bid: 212, clicks: 8412 },
  { date: "Nov 30, 2026", name: "QuietInbox", bid: 168, clicks: 6930 },
  { date: "Nov 29, 2026", name: "ShipLog", bid: 141, clicks: 5277 },
];

export const RIVAL_NAMES = [
  "nightowl_dev",
  "growthsam",
  "lena.ships",
  "bidbot_42",
];
