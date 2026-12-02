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

export type BidOrigin = "sample" | "user" | "rival";

export interface AuctionBid {
  id: string;
  bidderName: string;
  productName: string;
  amount: number;
  timestamp: string;
  origin: BidOrigin;
}

export interface SubmitBidInput {
  productName: string;
  productUrl: string;
  pitch: string;
  email: string;
  amount: number;
}

interface AuctionContextValue {
  featuredProduct: {
    name: string;
    attribution: string;
  };
  highestBid: number;
  nextMinimumBid: number;
  bidInput: string;
  setBidInput: (value: string) => void;
  bids: AuctionBid[];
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

const INITIAL_HIGHEST_BID = 47;

const INITIAL_SAMPLE_BIDS: AuctionBid[] = [
  {
    id: "sample-5",
    bidderName: "ClipNote (Sample)",
    productName: "ClipNote",
    amount: 47,
    timestamp: "19:42 UTC",
    origin: "sample",
  },
  {
    id: "sample-4",
    bidderName: "PixelLedger (Sample)",
    productName: "PixelLedger",
    amount: 39,
    timestamp: "17:18 UTC",
    origin: "sample",
  },
  {
    id: "sample-3",
    bidderName: "DraftPulse (Sample)",
    productName: "DraftPulse",
    amount: 28,
    timestamp: "14:05 UTC",
    origin: "sample",
  },
  {
    id: "sample-2",
    bidderName: "StackBrief (Sample)",
    productName: "StackBrief",
    amount: 15,
    timestamp: "10:31 UTC",
    origin: "sample",
  },
  {
    id: "sample-1",
    bidderName: "TinyMetrics (Sample)",
    productName: "TinyMetrics",
    amount: 8,
    timestamp: "06:14 UTC",
    origin: "sample",
  },
];

function formatUtcTimestamp(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss} UTC`;
}

const AuctionContext = createContext<AuctionContextValue | null>(null);

export function AuctionProvider({ children }: { children: ReactNode }) {
  const [highestBid, setHighestBid] = useState<number>(INITIAL_HIGHEST_BID);
  const [bidInput, setBidInput] = useState<string>(String(INITIAL_HIGHEST_BID + 1));
  const [bids, setBids] = useState<AuctionBid[]>(INITIAL_SAMPLE_BIDS);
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
          error: `Your bid must be at least ${formatUsd(minRequired)} ($1 above the current ${formatUsd(currentHighest)} highest bid).`,
        };
      }

      const cleanName = input.productName.trim();
      const newBid: AuctionBid = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        bidderName: `${cleanName} (You)`,
        productName: cleanName,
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
            `You have been outbid. Simulated rival FocusGrid bid ${formatUsd(rivalAmount)}. Raise your bid to ${formatUsd(rivalAmount + 1)} or more to retake the lead.`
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
        featuredProduct: {
          name: "ClipNote",
          attribution: "by ClipNote",
        },
        highestBid,
        nextMinimumBid: highestBid + 1,
        bidInput,
        setBidInput,
        bids,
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
