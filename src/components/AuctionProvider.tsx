"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const CATEGORIES = [
  "Agents",
  "Productivity",
  "Developer",
  "Marketing",
  "Finance",
  "Analytics",
  "AI",
  "Design",
  "Other",
];

export function domainOf(url: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    if (!u.hostname.includes(".")) return null;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export type BidOrigin = "sample" | "user" | "rival";
export type LeaderboardTab = "all-time" | "today" | "yesterday";

export interface AuctionBid {
  id: string;
  bidderName: string;
  productName: string;
  tagline: string;
  description: string;
  category: string;
  domain: string;
  url: string;
  timeAgo: string;
  clicks: number;
  amount: number;
  timestamp: string;
  origin: BidOrigin;
}

export interface SubmitBidInput {
  productName: string;
  productUrl: string;
  pitch: string;
  email: string;
  category?: string;
  amount: number;
}

interface AuctionContextValue {
  activeTab: LeaderboardTab;
  setActiveTab: (tab: LeaderboardTab) => void;
  featuredProduct: AuctionBid;
  highestBid: number;
  nextMinimumBid: number;
  bidInput: string;
  setBidInput: (value: string) => void;
  quickUrl: string;
  setQuickUrl: (value: string) => void;
  formName: string;
  setFormName: (value: string) => void;
  formCategory: string;
  setFormCategory: (value: string) => void;
  prefillEntry: (entry: AuctionBid) => void;
  bids: AuctionBid[];
  yesterdayBids: AuctionBid[];
  allTimeBids: AuctionBid[];
  hasUserBid: boolean;
  isOutbid: boolean;
  latestUserBid: { productName: string; amount: number } | null;
  outbidMessage: string | null;
  submitBid: (input: SubmitBidInput) => { ok: boolean; error?: string };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function extractDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return rawUrl.trim() || "example.com";
  }
}

function formatUtcTimestamp(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss} UTC`;
}

const INITIAL_HIGHEST_BID = 47;

const INITIAL_TODAY_BIDS: AuctionBid[] = [
  {
    id: "sample-5",
    bidderName: "ClipNote",
    productName: "ClipNote",
    tagline: "Turn messy meeting clips into structured, searchable notes.",
    description:
      "Record short browser or desktop clips and automatically extract action items, timestamps, and clean markdown summaries for your team.",
    category: "Agents",
    domain: "clipnote.com",
    url: "https://clipnote.com",
    timeAgo: "2 months ago",
    clicks: 72817,
    amount: 47,
    timestamp: "19:42 UTC",
    origin: "sample",
  },
  {
    id: "sample-4",
    bidderName: "PixelLedger",
    productName: "PixelLedger",
    tagline: "Visual cashflow tracking for solo founders and small studios.",
    description:
      "Connect bank exports or Stripe CSVs to see runway, recurring invoices, and monthly burn in one clean ledger without accounting jargon.",
    category: "Finance",
    domain: "pixelledger.co",
    url: "https://pixelledger.co",
    timeAgo: "3 hours ago",
    clicks: 41290,
    amount: 39,
    timestamp: "17:18 UTC",
    origin: "sample",
  },
  {
    id: "sample-3",
    bidderName: "DraftPulse",
    productName: "DraftPulse",
    tagline: "Ship changelog updates directly from merged pull requests.",
    description:
      "Turns commit history and PR titles into concise release notes you can publish to your site or email list in one click.",
    category: "DevTools",
    domain: "draftpulse.dev",
    url: "https://draftpulse.dev",
    timeAgo: "6 hours ago",
    clicks: 29450,
    amount: 28,
    timestamp: "14:05 UTC",
    origin: "sample",
  },
  {
    id: "sample-2",
    bidderName: "StackBrief",
    productName: "StackBrief",
    tagline: "Daily architecture digests for engineering leads.",
    description:
      "Curated technical breakdowns of production systems and incident postmortems.",
    category: "Media",
    domain: "stackbrief.io",
    url: "https://stackbrief.io",
    timeAgo: "9 hours ago",
    clicks: 14820,
    amount: 15,
    timestamp: "10:31 UTC",
    origin: "sample",
  },
  {
    id: "sample-1",
    bidderName: "TinyMetrics",
    productName: "TinyMetrics",
    tagline: "Lightweight privacy-first analytics under 1 KB.",
    description:
      "Track page views, referrers, and outbound clicks without cookies or banners.",
    category: "Analytics",
    domain: "tinymetrics.app",
    url: "https://tinymetrics.app",
    timeAgo: "14 hours ago",
    clicks: 9310,
    amount: 8,
    timestamp: "06:14 UTC",
    origin: "sample",
  },
];

const YESTERDAY_BIDS: AuctionBid[] = [
  {
    id: "yest-1",
    bidderName: "SheetForge",
    productName: "SheetForge",
    tagline: "Turn Google Sheets into fast internal REST endpoints.",
    description:
      "Publish read/write JSON APIs from any spreadsheet with token auth and instant caching.",
    category: "DevTools",
    domain: "sheetforge.io",
    url: "https://sheetforge.io",
    timeAgo: "1 day ago",
    clicks: 54120,
    amount: 64,
    timestamp: "23:58 UTC",
    origin: "sample",
  },
  {
    id: "yest-2",
    bidderName: "BriefBox",
    productName: "BriefBox",
    tagline: "Async client onboarding portals for independent designers.",
    description:
      "Collect assets, contracts, and milestone sign-offs in one clean link.",
    category: "Design",
    domain: "briefbox.co",
    url: "https://briefbox.co",
    timeAgo: "1 day ago",
    clicks: 31040,
    amount: 52,
    timestamp: "21:14 UTC",
    origin: "sample",
  },
  {
    id: "yest-3",
    bidderName: "CronPing",
    productName: "CronPing",
    tagline: "Dead-simple heartbeat alerts for background jobs.",
    description:
      "Get notified on Slack or email the moment a scheduled task goes silent.",
    category: "Ops",
    domain: "cronping.dev",
    url: "https://cronping.dev",
    timeAgo: "1 day ago",
    clicks: 18440,
    amount: 34,
    timestamp: "16:40 UTC",
    origin: "sample",
  },
];

const ALL_TIME_BIDS: AuctionBid[] = [
  {
    id: "all-1",
    bidderName: "PromptDock",
    productName: "PromptDock",
    tagline: "Version control and diff testing for production LLM prompts.",
    description:
      "Compare model outputs side-by-side across commits and track token latency before shipping.",
    category: "Agents",
    domain: "promptdock.ai",
    url: "https://promptdock.ai",
    timeAgo: "12 days ago",
    clicks: 118420,
    amount: 210,
    timestamp: "23:59 UTC",
    origin: "sample",
  },
  {
    id: "all-2",
    bidderName: "InvoiceMint",
    productName: "InvoiceMint",
    tagline: "One-click tax-ready PDF invoices for global freelancers.",
    description:
      "Supports multi-currency conversion, VAT IDs, and instant payment links.",
    category: "Finance",
    domain: "invoicemint.com",
    url: "https://invoicemint.com",
    timeAgo: "19 days ago",
    clicks: 94310,
    amount: 165,
    timestamp: "23:57 UTC",
    origin: "sample",
  },
  {
    id: "all-3",
    bidderName: "MailBench",
    productName: "MailBench",
    tagline: "Local SMTP sandbox for testing transactional emails.",
    description:
      "Inspect HTML rendering, spam headers, and webhook payloads without sending real emails.",
    category: "DevTools",
    domain: "mailbench.dev",
    url: "https://mailbench.dev",
    timeAgo: "1 month ago",
    clicks: 81905,
    amount: 120,
    timestamp: "23:55 UTC",
    origin: "sample",
  },
];

const AuctionContext = createContext<AuctionContextValue | null>(null);

export function AuctionProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>("today");
  const [highestBid, setHighestBid] = useState<number>(INITIAL_HIGHEST_BID);
  const [bidInput, setBidInput] = useState<string>(
    String(INITIAL_HIGHEST_BID + 1)
  );
  const [quickUrl, setQuickUrl] = useState<string>("");
  const [formName, setFormName] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>("Agents");
  const [bids, setBids] = useState<AuctionBid[]>(INITIAL_TODAY_BIDS);
  const [hasUserBid, setHasUserBid] = useState(false);
  const [isOutbid, setIsOutbid] = useState(false);
  const [latestUserBid, setLatestUserBid] = useState<{
    productName: string;
    amount: number;
  } | null>(null);
  const [outbidMessage, setOutbidMessage] = useState<string | null>(null);

  const highestBidRef = useRef(INITIAL_HIGHEST_BID);
  const latestUserBidAmountRef = useRef<number>(0);
  const rivalTimerStartedRef = useRef(false);
  const rivalTimerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rivalTimerIdRef.current !== null) {
        clearTimeout(rivalTimerIdRef.current);
        rivalTimerIdRef.current = null;
      }
    };
  }, []);

  const prefillEntry = useCallback((entry: AuctionBid) => {
    setFormName(entry.productName);
    setQuickUrl(entry.url);
    setFormCategory(CATEGORIES.includes(entry.category) ? entry.category : "Other");
    setBidInput(String(highestBidRef.current + 1));
    const target = document.getElementById("bid-form");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const submitBid = useCallback(
    (input: SubmitBidInput): { ok: boolean; error?: string } => {
      const currentHighest = highestBidRef.current;
      const minRequired = currentHighest + 1;

      if (!Number.isFinite(input.amount) || input.amount < 1) {
        return { ok: false, error: "Minimum bid is $1." };
      }

      if (input.amount < minRequired) {
        return {
          ok: false,
          error: `Bid must be at least ${formatUsd(minRequired)} ($1 above current ${formatUsd(currentHighest)}).`,
        };
      }

      const cleanName = input.productName.trim();
      const cleanPitch = input.pitch.trim();
      const cleanUrl = input.productUrl.trim();
      const isHandle = /^@[A-Za-z0-9_]{1,30}$/.test(cleanUrl);
      const resolvedDomain = isHandle ? cleanUrl : domainOf(cleanUrl) ?? extractDomain(cleanUrl);
      const resolvedUrl = isHandle
        ? `https://x.com/${cleanUrl.slice(1)}`
        : /^https?:\/\//i.test(cleanUrl)
        ? cleanUrl
        : `https://${cleanUrl}`;
      const newBid: AuctionBid = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        bidderName: `${cleanName} (You)`,
        productName: cleanName,
        tagline: cleanPitch,
        description: `${cleanPitch} Submitted to the daily homepage spotlight auction.`,
        category: input.category || "Other",
        domain: resolvedDomain,
        url: resolvedUrl,
        timeAgo: "Just now",
        clicks: 1,
        amount: input.amount,
        timestamp: formatUtcTimestamp(new Date()),
        origin: "user",
      };

      highestBidRef.current = input.amount;
      latestUserBidAmountRef.current = input.amount;

      setHighestBid(input.amount);
      setBidInput(String(input.amount + 1));
      setBids((prev) => [newBid, ...prev]);
      setHasUserBid(true);
      setIsOutbid(false);
      setOutbidMessage(null);
      setLatestUserBid({ productName: cleanName, amount: input.amount });
      setActiveTab("today");

      // Start the 45-second simulated rival timer once on the user's first valid bid.
      if (!rivalTimerStartedRef.current) {
        rivalTimerStartedRef.current = true;
        rivalTimerIdRef.current = setTimeout(() => {
          rivalTimerIdRef.current = null;
          const rivalAmount =
            Math.max(highestBidRef.current, latestUserBidAmountRef.current) + 1;

          const rivalBid: AuctionBid = {
            id: `rival-${Date.now()}`,
            bidderName: "FocusGrid (Simulated Rival)",
            productName: "FocusGrid",
            tagline: "Distraction-free time blocking for deep engineering work.",
            description:
              "Simulated demo rival bid. Automatically challenges your bid after 45 seconds so you can test raising your bid.",
            category: "Productivity",
            domain: "focusgrid.app",
            url: "https://focusgrid.app",
            timeAgo: "Just now",
            clicks: 1240,
            amount: rivalAmount,
            timestamp: formatUtcTimestamp(new Date()),
            origin: "rival",
          };

          highestBidRef.current = rivalAmount;
          setHighestBid(rivalAmount);
          setBidInput((prev) => {
            const parsed = Number(prev);
            return !Number.isFinite(parsed) || parsed < rivalAmount + 1
              ? String(rivalAmount + 1)
              : prev;
          });
          setBids((prev) => [rivalBid, ...prev]);
          setIsOutbid(true);
          setOutbidMessage(
            `You were outbid by simulated rival FocusGrid (${formatUsd(rivalAmount)}). Raise your bid to ${formatUsd(rivalAmount + 1)} or more.`
          );
        }, 45_000);
      }

      return { ok: true };
    },
    []
  );

  return (
    <AuctionContext.Provider
      value={{
        activeTab,
        setActiveTab,
        featuredProduct: INITIAL_TODAY_BIDS[0],
        highestBid,
        nextMinimumBid: highestBid + 1,
        bidInput,
        setBidInput,
        quickUrl,
        setQuickUrl,
        formName,
        setFormName,
        formCategory,
        setFormCategory,
        prefillEntry,
        bids,
        yesterdayBids: YESTERDAY_BIDS,
        allTimeBids: ALL_TIME_BIDS,
        hasUserBid,
        isOutbid,
        latestUserBid,
        outbidMessage,
        submitBid,
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
}

export function useAuction(): AuctionContextValue {
  const ctx = useContext(AuctionContext);
  if (!ctx) {
    throw new Error("useAuction must be used inside <AuctionProvider>");
  }
  return ctx;
}
