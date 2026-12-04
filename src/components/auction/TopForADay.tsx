"use client";

import Link from "next/link";
import { Clock, CreditCard, Send, Trophy } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import {
  domainOf,
  formatCountdown,
  highestBid,
  minNextBid,
  msUntilMidnightUTC,
  rankEntries,
  timeAgo,
  validateBid,
  type Entry,
} from "@/lib/auction";
import {
  CATEGORIES,
  INITIAL_ACTIVITY,
  INITIAL_ENTRIES,
  INITIAL_PAST_WINNERS,
  type Activity,
} from "./data";
import {
  FAQ_ITEMS,
  HOMEPAGE_RULES,
  HOW_IT_WORKS_STEPS,
  SITE_URL,
} from "@/lib/site-content";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const LAUNCH_OFFER_END_UTC = Date.UTC(2026, 11, 12, 23, 59, 59);
let clientLoadedAtMs = 0;

type Toast = { id: number; text: string; tone: "ok" | "warn" };
type PastWinner = { date: string; name: string; bid: number; clicks: number };

const STEP_ICONS = [Send, Trophy, CreditCard, Clock];

function utcDateKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function formatUtcWinnerDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function TopForADay() {
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES);
  const [activity, setActivity] = useState<Activity[]>(INITIAL_ACTIVITY);
  const [pastWinners, setPastWinners] =
    useState<PastWinner[]>(INITIAL_PAST_WINNERS);
  const [liveMode, setLiveMode] = useState(false);
  const [visitorsToday, setVisitorsToday] = useState<number | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [tab, setTab] = useState<"today" | "all">("today");
  const [amountText, setAmountText] = useState("1");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("Other");
  const [name, setName] = useState("");
  const [pitch, setPitch] = useState("");
  const [email, setEmail] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [sentOtpEmail, setSentOtpEmail] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [otpSending, setOtpSending] = useState(false);
  const [subEmail, setSubEmail] = useState("");
  const [subStatus, setSubStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [myEntryId, setMyEntryId] = useState<string | null>(null);
  const [lastPlacedBid, setLastPlacedBid] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const subscribeClock = useCallback((onStoreChange: () => void) => {
    const id = setInterval(onStoreChange, 1000);
    return () => clearInterval(id);
  }, []);

  const nowSeconds = useSyncExternalStore(
    subscribeClock,
    () => {
      if (clientLoadedAtMs === 0) clientLoadedAtMs = Date.now();
      return Math.floor(Date.now() / 1000);
    },
    () => 0
  );
  const nowMs = nowSeconds > 0 ? nowSeconds * 1000 : null;

  const seqRef = useRef(1);
  const entriesRef = useRef(entries);
  const utcDayRef = useRef("");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  useEffect(() => {
    if (utcDayRef.current === "") {
      utcDayRef.current = utcDateKey(Date.now());
    }
  }, []);

  // Sync UTC clock with Vercel server time (/api/time)
  useEffect(() => {
    let active = true;
    fetch("/api/time")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { serverNowMs?: number } | null) => {
        if (!active || !data?.serverNowMs) return;
        setServerOffsetMs(data.serverNowMs - Date.now());
      })
      .catch(() => {
        // Fallback to local UTC epoch when offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate live Supabase/Dodo auction state
  useEffect(() => {
    let active = true;
    fetch("/api/auction/state")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.liveMode) return;
        setLiveMode(true);
        if (typeof data.visitorsToday === "number") {
          setVisitorsToday(data.visitorsToday);
        }
        const liveEntries: Entry[] = (data.bids || []).map(
          (
            b: {
              id: string;
              productId: string;
              name: string;
              url: string;
              pitch: string;
              category: string;
              amount: number;
              clicks: number;
              createdAt: string;
            },
            idx: number
          ) => ({
            id: b.productId || b.id,
            name: b.name,
            tagline: b.pitch,
            description: b.pitch,
            category: b.category,
            domain: domainOf(b.url) ?? b.url,
            url: `/go/${b.productId}`,
            listed: "today",
            clicks: b.clicks ?? 0,
            bid: b.amount,
            seq: idx + 1,
          })
        );
        setEntries(liveEntries);
        setAmountText(
          String(
            liveEntries.length > 0
              ? Math.max(...liveEntries.map((e) => e.bid)) + 1
              : 1
          )
        );
        setActivity(
          liveEntries.map((e) => ({
            id: `live-${e.id}`,
            product: e.name,
            amount: e.bid,
            bidder: e.name,
            at: 0,
          }))
        );
        if (Array.isArray(data.winners)) {
          setPastWinners(data.winners);
        }
      })
      .catch(() => {
        // Keep clean empty state when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const syncedNowMs = nowMs === null ? null : nowMs + serverOffsetMs;

  useEffect(() => {
    if (syncedNowMs === null) return;
    const currentDay = utcDateKey(syncedNowMs);
    if (utcDayRef.current && currentDay !== utcDayRef.current) {
      const previousDayMs = syncedNowMs - 60_000;
      utcDayRef.current = currentDay;
      const timerId = setTimeout(() => {
        const currentRanked = rankEntries(entriesRef.current);
        const winner = currentRanked[0];
        if (winner) {
          setPastWinners((prev) => [
            {
              date: formatUtcWinnerDate(previousDayMs),
              name: winner.name,
              bid: winner.bid,
              clicks: winner.clicks,
            },
            ...prev,
          ]);
        }
        setEntries([]);
        setActivity([]);
        setMyEntryId(null);
        setLastPlacedBid(null);
        setAmountText("1");
        setToast({
          id: Date.now(),
          tone: "ok",
          text: winner
            ? `Midnight UTC: ${winner.name} won at ${usd(winner.bid)}. New auction open at $1.`
            : "Midnight UTC: New daily auction open at $1.",
        });
      }, 0);
      return () => clearTimeout(timerId);
    }
  }, [syncedNowMs]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const ranked = useMemo(() => rankEntries(entries), [entries]);
  const highest = highestBid(entries);
  const minBid = minNextBid(entries);
  const amount = Number(amountText);
  const elapsed =
    syncedNowMs === null || clientLoadedAtMs === 0
      ? 0
      : syncedNowMs - clientLoadedAtMs;
  const countdown =
    syncedNowMs === null
      ? ""
      : formatCountdown(msUntilMidnightUTC(syncedNowMs));
  const showLaunchOffer =
    syncedNowMs === null ? true : syncedNowMs <= LAUNCH_OFFER_END_UTC;
  const leaderIsMe = ranked[0]?.id === myEntryId && myEntryId !== null;
  const normalizedEmail = email.trim().toLowerCase();
  const isEmailVerified =
    verifiedEmail !== null && verifiedEmail === normalizedEmail;

  const stamp = () =>
    clientLoadedAtMs ? Date.now() - clientLoadedAtMs : 0;

  const step = (d: number) => {
    const cur = Number.isFinite(amount) ? amount : minBid;
    setAmountText(String(Math.max(minBid, Math.round(cur) + d)));
  };

  const bidOnEntry = (e: Entry) => {
    setName(e.name);
    setUrl(e.url);
    setPitch(e.tagline);
    setCategory(CATEGORIES.includes(e.category) ? e.category : "Other");
    setAmountText(String(minBid));
    setErrors({});
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const trackClick = (entryId: string) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === entryId ? { ...item, clicks: item.clicks + 1 } : item
      )
    );
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/auction/click", JSON.stringify({ entryId }));
    }
  };

  const sendOtp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrors((prev) => ({ ...prev, email: "Enter a valid email first." }));
      return;
    }
    setOtpSending(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.email;
      delete next.otp;
      return next;
    });

    try {
      const res = await fetch("/api/auction/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      if (res.ok) {
        setSentOtpEmail(cleanEmail);
        setToast({
          id: Date.now(),
          tone: "ok",
          text: `6-digit verification code sent to ${cleanEmail}.`,
        });
      } else {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setErrors((prev) => ({
          ...prev,
          email: errData.error || "Unable to send verification code.",
        }));
      }
    } catch {
      setErrors((prev) => ({
        ...prev,
        email: "Email OTP service unavailable.",
      }));
    } finally {
      setOtpSending(false);
    }
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const input = { name, url, pitch, email, amount, category };
    const errs = validateBid(input, minBid);

    if (!isEmailVerified) {
      const cleanOtp = otpInput.trim();
      if (liveMode) {
        try {
          const verifyRes = await fetch("/api/auction/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: normalizedEmail, code: cleanOtp }),
          });
          if (!verifyRes.ok) {
            const vErr = (await verifyRes.json()) as { error?: string };
            errs["otp"] = vErr.error || "Invalid 6-digit OTP code.";
          }
        } catch {
          errs["otp"] = "Could not verify OTP code.";
        }
      } else if (sentOtpEmail !== normalizedEmail) {
        errs["otp"] = "Send and enter your 6-digit email OTP code.";
      } else if (!/^\d{6}$/.test(cleanOtp)) {
        errs["otp"] = "Enter the valid 6-digit OTP code.";
      }
    }

    setErrors(errs);
    if (Object.keys(errs).length) return;

    if (!isEmailVerified) {
      setVerifiedEmail(normalizedEmail);
    }

    if (liveMode) {
      try {
        const bidRes = await fetch("/api/auction/bid", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            url: url.trim(),
            pitch: pitch.trim(),
            email: normalizedEmail,
            category,
            amount,
          }),
        });
        const bidData = (await bidRes.json()) as {
          error?: string;
          productId?: string;
          amount?: number;
        };
        if (!bidRes.ok) {
          setErrors({ amount: bidData.error || "Unable to place bid." });
          return;
        }
        const key = url.trim().startsWith("@")
          ? url.trim().toLowerCase()
          : domainOf(url.trim());
        const newId = bidData.productId || `bid-${Date.now()}`;
        const seq = ++seqRef.current;
        setEntries((prev) => [
          ...prev,
          {
            id: newId,
            name: name.trim(),
            tagline: pitch.trim(),
            description: pitch.trim(),
            category,
            domain: key ?? url.trim(),
            url: `/go/${newId}`,
            listed: "just now",
            clicks: 0,
            bid: amount,
            seq,
            mine: true,
          },
        ]);
        setMyEntryId(newId);
        setLastPlacedBid(amount);
        setAmountText(String(amount + 1));
        setActivity((prev) => [
          {
            id: `u${seq}`,
            product: name.trim(),
            amount,
            bidder: name.trim(),
            at: stamp(),
          },
          ...prev,
        ]);
        setToast({
          id: seq,
          tone: "ok",
          text: `Bid placed. ${name.trim()} leads at ${usd(amount)}.`,
        });
      } catch {
        setErrors({ amount: "Network error placing bid." });
      }
      return;
    }

    const key = url.trim().startsWith("@")
      ? url.trim().toLowerCase()
      : domainOf(url.trim());
    const seq = ++seqRef.current;
    const id = `mine-${seq}`;
    setEntries((prev) => [
      ...prev,
      {
        id,
        name: name.trim(),
        tagline: pitch.trim(),
        description: pitch.trim(),
        category,
        domain: key ?? url.trim(),
        url: url.trim().startsWith("@")
          ? `https://x.com/${url.trim().slice(1)}`
          : `https://${key}`,
        listed: "just now",
        clicks: 0,
        bid: amount,
        seq,
        mine: true,
      },
    ]);
    setMyEntryId(id);
    setLastPlacedBid(amount);
    setAmountText(String(amount + 1));
    setActivity((prev) => [
      {
        id: `u${seq}`,
        product: name.trim(),
        amount,
        bidder: name.trim(),
        at: stamp(),
      },
      ...prev,
    ]);
    setToast({
      id: seq,
      tone: "ok",
      text: `Bid placed. ${name.trim()} leads at ${usd(amount)}.`,
    });
  };

  const subscribeInbox = async (ev: FormEvent) => {
    ev.preventDefault();
    const clean = subEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setSubStatus("Enter a valid email address.");
      return;
    }
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: clean }),
      });
      if (res.ok) {
        setSubEmail("");
        setSubStatus("Subscribed. One email a day, no spam.");
      } else {
        setSubStatus("Could not subscribe right now.");
      }
    } catch {
      setSubStatus("Could not subscribe right now.");
    }
  };

  const field =
    "h-11 w-full rounded-full border border-input bg-card px-4 text-[15px] outline-hidden placeholder:text-muted-foreground focus-visible:border-ring";
  const err = (k: string) =>
    errors[k] && (
      <p className="mt-1 px-4 text-xs text-destructive">{errors[k]}</p>
    );

  const shareText = lastPlacedBid
    ? `I just bid ${usd(lastPlacedBid)} for the Top for a day homepage. Outbid me if you can. ${SITE_URL}/`
    : "";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 pt-6 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="shrink-0 text-[22px] font-medium tracking-[-0.04em]"
          >
            Top for a <span className="text-primary">day</span>
          </Link>
          {visitorsToday !== null && (
            <span className="hidden items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground md:inline-flex">
              <span className="size-2 rounded-full bg-live" />
              {visitorsToday.toLocaleString("en-US")} visitors today
            </span>
          )}
        </div>
        <nav className="flex items-center gap-3 text-xs font-medium text-muted-foreground sm:gap-6 sm:text-sm">
          <Link href="/rules" className="hover:text-foreground">
            Rules
          </Link>
          <a href="#past-winners" className="hover:text-foreground">
            Past winners
          </a>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-16">
        <div className="mt-6 flex justify-center">
          <div
            role="tablist"
            className="inline-flex rounded-full border border-border bg-card p-1"
          >
            {(["all", "today"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[15px] font-medium transition-colors cursor-pointer sm:text-base ${
                  tab === t
                    ? "bg-primary text-primary-foreground"
                    : "text-primary hover:bg-muted"
                }`}
              >
                {t === "today" && (
                  <span
                    className={`size-2 rounded-full ${
                      tab === t ? "bg-primary-foreground" : "bg-primary"
                    }`}
                  />
                )}
                {t === "all" ? "All-time" : "Today"}
              </button>
            ))}
          </div>
        </div>

        <div ref={formRef} className="scroll-mt-6">
          <h1 className="mt-6 text-center text-xs font-medium text-muted-foreground">
            One homepage spotlight for indie makers every day.
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[32px] leading-tight font-semibold tracking-[-0.03em] sm:text-[44px]">
            <span>Place your bid</span>
            <span className="inline-flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease bid"
                onClick={() => step(-1)}
                className="grid size-6 place-items-center rounded-full bg-muted text-sm font-semibold text-primary hover:bg-secondary cursor-pointer"
              >
                −
              </button>
              <label className="inline-flex items-baseline text-primary">
                <span>$</span>
                <input
                  aria-label="Bid amount USD"
                  inputMode="numeric"
                  value={amountText}
                  onChange={(e) =>
                    setAmountText(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  style={{ width: `${Math.max(2, amountText.length) + 0.3}ch` }}
                  className="bg-transparent font-semibold text-primary outline-hidden"
                />
              </label>
              <button
                type="button"
                aria-label="Increase bid"
                onClick={() => step(1)}
                className="grid size-6 place-items-center rounded-full bg-muted text-sm font-semibold text-primary hover:bg-secondary cursor-pointer"
              >
                +
              </button>
            </span>
          </div>

          <p className="mt-2 text-center text-sm text-muted-foreground">
            One homepage, one winner, every day. Bidding is free, no money
            held, only the winner pays.
          </p>

          <p className="mt-2 text-center text-sm text-muted-foreground">
            {entries.length > 0 && (
              <>
                <span className="font-medium text-foreground">
                  {entries.length} {entries.length === 1 ? "bid" : "bids"} today
                </span>
                <span className="mx-1.5">·</span>
                <span className="font-medium text-foreground">
                  {usd(highest)} highest
                </span>
                <span className="mx-1.5">·</span>
              </>
            )}
            Minimum next bid:{" "}
            <span className="font-medium text-foreground">{usd(minBid)}</span>
            <span className="mx-1.5">·</span>Ends in{" "}
            <span
              className="font-mono text-foreground"
              data-testid="countdown"
              suppressHydrationWarning
            >
              {countdown}
            </span>
          </p>
          <p className="mt-0.5 text-center text-[11px] text-muted-foreground">
            Ends at midnight UTC, 00:00 UTC
            {showLaunchOffer &&
              " · First 7 days: 5 Dec to 12 Dec 2026 ($1 minimum only, no reserve)"}
          </p>
          <p className="mt-1 text-center text-xs text-muted-foreground">
            {[10, 25, 50].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setAmountText(String(minBid + n))}
                className="mx-1.5 underline-offset-2 hover:text-foreground hover:underline cursor-pointer"
              >
                +${n}
              </button>
            ))}
          </p>
          {errors["amount"] && (
            <p className="mt-1 text-center text-xs text-destructive">
              {errors["amount"]}
            </p>
          )}

          <form
            onSubmit={submit}
            noValidate
            className="mx-auto mt-6 max-w-[56rem] space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <input
                  aria-label="Product name"
                  required
                  placeholder="Product name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={field}
                />
                {err("name")}
              </div>
              <div>
                <input
                  aria-label="Product URL"
                  required
                  placeholder="Product URL or @handle"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className={field}
                />
                {err("url")}
              </div>
            </div>

            <div>
              <input
                aria-label="One-line pitch"
                required
                placeholder="One-line pitch"
                maxLength={140}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                className={field}
              />
              {err("pitch")}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="min-w-0 sm:flex-[1.5]">
                <div className="flex gap-2">
                  <input
                    aria-label="Your email"
                    type="email"
                    required
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (
                        verifiedEmail !== e.target.value.trim().toLowerCase()
                      ) {
                        setVerifiedEmail(null);
                      }
                    }}
                    className={field}
                  />
                  <button
                    type="button"
                    onClick={sendOtp}
                    disabled={otpSending}
                    className="h-11 shrink-0 rounded-full border border-input bg-card px-4 text-xs font-medium text-foreground hover:bg-muted cursor-pointer disabled:opacity-60"
                  >
                    {isEmailVerified
                      ? "Verified"
                      : otpSending
                      ? "Sending..."
                      : sentOtpEmail === normalizedEmail
                      ? "Resend OTP"
                      : "Send OTP"}
                  </button>
                </div>
                {err("email")}
              </div>

              {!isEmailVerified && (
                <div className="sm:w-36">
                  <input
                    aria-label="6-digit OTP code"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit OTP"
                    value={otpInput}
                    onChange={(e) =>
                      setOtpInput(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    className={`${field} font-mono text-center`}
                  />
                  {err("otp")}
                </div>
              )}

              <select
                aria-label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`${field} text-sm sm:w-40`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>

              <button
                type="submit"
                className="h-11 shrink-0 rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground hover:bg-primary/85 cursor-pointer"
              >
                {myEntryId ? "Raise my bid" : "Place bid"}
              </button>
            </div>

            <p className="px-4 text-xs text-muted-foreground">
              You only pay if you win at midnight UTC. Losers pay nothing. No
              card charge at bid time.
            </p>
          </form>

          {myEntryId && (
            <div className="mt-3 text-center text-xs text-muted-foreground space-y-2">
              <p>
                {leaderIsMe
                  ? `You are #1 at ${usd(ranked[0]?.bid ?? 0)}. You will pay ${usd(ranked[0]?.bid ?? 0)} at midnight if you stay #1.`
                  : "You've been outbid. You pay nothing."}
              </p>
              {lastPlacedBid !== null && (
                <p>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    Share your bid on X
                  </a>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-6">
          <section aria-labelledby="ranking-h" className="min-w-0">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2
                id="ranking-h"
                className="flex items-center gap-2 text-[15px] font-medium"
              >
                <span className="size-1.5 rounded-full bg-primary" />
                {tab === "today" ? "Today's ranking" : "All-time winners"}
              </h2>
              <Link
                href="/past-winners"
                className="text-xs text-primary hover:underline"
              >
                See all ›
              </Link>
            </div>
            {tab === "today" ? (
              ranked.length > 0 ? (
                <>
                  <ol className="flex flex-col">
                    {ranked.map((e, i) => (
                      <Row
                        key={e.id}
                        e={e}
                        rank={i + 1}
                        minBid={minBid}
                        onBid={() => bidOnEntry(e)}
                        onVisit={() => trackClick(e.id)}
                      />
                    ))}
                  </ol>
                  <p className="mt-3 px-1 text-xs text-muted-foreground">
                    The #1 entry is the current leader — the top valid bid at
                    00:00 UTC takes the single homepage spot for 24 hours.
                  </p>
                </>
              ) : (
                <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-muted-foreground">
                  No bids yet today. Be the first. Bid $1 to take #1.
                </p>
              )
            ) : (
              <ArchiveList winners={pastWinners} />
            )}
          </section>

          <aside className="flex min-w-0 flex-col gap-8 text-sm">
            <section aria-labelledby="activity-h">
              <h2
                id="activity-h"
                className="flex items-center gap-2 text-[15px] font-medium"
              >
                <span className="size-1.5 rounded-full bg-primary" />
                Latest activity
              </h2>
              {activity.length > 0 ? (
                <ul
                  className="mt-3 flex flex-col gap-2.5"
                  data-testid="activity"
                >
                  {activity.slice(0, 8).map((a) => (
                    <li key={a.id} className="text-[13px] leading-snug">
                      <span className="font-medium">{a.bidder}</span>
                      <span className="text-muted-foreground"> bid </span>
                      <span className="font-medium text-primary">
                        {usd(a.amount)}
                      </span>
                      <span className="text-muted-foreground"> on </span>
                      <span className="font-medium">{a.product}</span>
                      <span className="block text-xs text-muted-foreground">
                        {timeAgo(elapsed - a.at)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-muted-foreground">
                  No activity yet today. Your bid will show here.
                </p>
              )}
            </section>

            <section
              id="past-winners"
              aria-labelledby="past-h"
              className="scroll-mt-6"
            >
              <h2
                id="past-h"
                className="flex items-center gap-2 text-[15px] font-medium"
              >
                <span className="size-1.5 rounded-full bg-primary" />
                Past winners
              </h2>
              <ArchiveList winners={pastWinners} compact />

              <form onSubmit={subscribeInbox} className="mt-6 space-y-2">
                <p className="text-xs font-medium text-foreground">
                  Get tomorrow&apos;s winner in your inbox.
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Enter email, no spam, one email a day.
                </p>
                <div className="flex gap-1.5">
                  <input
                    type="email"
                    aria-label="Daily winner email"
                    placeholder="you@domain.com"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    className="h-9 min-w-0 flex-1 rounded-full border border-input bg-card px-3 text-xs outline-hidden focus-visible:border-ring"
                  />
                  <button
                    type="submit"
                    className="h-9 shrink-0 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/85 cursor-pointer"
                  >
                    Join
                  </button>
                </div>
                {subStatus && (
                  <p className="text-[11px] text-muted-foreground">
                    {subStatus}
                  </p>
                )}
              </form>
            </section>
          </aside>
        </div>

        {/* How it works & Rules */}
        <section
          aria-labelledby="how-h"
          className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-2"
        >
          <div>
            <h2 id="how-h" className="text-[15px] font-medium text-foreground">
              How it works
            </h2>
            <ol className="mt-3 space-y-2.5 text-xs text-muted-foreground">
              {HOW_IT_WORKS_STEPS.map((s, idx) => {
                const Icon = STEP_ICONS[idx] || Send;
                return (
                  <li key={s.step} className="flex items-start gap-2.5">
                    <Icon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      <strong className="text-foreground">
                        {s.step}. {s.title}
                      </strong>{" "}
                      {s.text}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div id="rules" className="scroll-mt-6">
            <h2 className="text-[15px] font-medium text-foreground">Rules</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-muted-foreground">
              {HOMEPAGE_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-muted-foreground">
              <Link href="/rules" className="text-primary hover:underline">
                Full rules &amp; examples
              </Link>{" "}
              ·{" "}
              <Link href="/terms" className="text-primary hover:underline">
                Full Terms
              </Link>
            </p>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section
          id="faq"
          aria-labelledby="faq-h"
          className="mt-10 border-t border-border pt-8"
        >
          <div className="flex items-center justify-between">
            <h2 id="faq-h" className="text-[15px] font-medium text-foreground">
              FAQ
            </h2>
            <Link href="/faq" className="text-xs text-primary hover:underline">
              All FAQ ›
            </Link>
          </div>
          <div className="mt-3 divide-y divide-border">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="group py-2.5 text-xs">
                <summary className="cursor-pointer list-none font-medium text-foreground">
                  <h3 className="inline text-xs font-medium">{item.q}</h3>
                </summary>
                <p className="mt-1.5 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-8 text-xs text-muted-foreground sm:grid-cols-[1fr_auto]">
          <div>
            <p className="text-sm font-medium text-foreground">
              Top for a <span className="text-primary">day</span>
            </p>
            <p className="mt-1">
              One homepage. One winner. Every day. Ends at midnight UTC:{" "}
              <span
                className="font-mono text-foreground"
                suppressHydrationWarning
              >
                {countdown}
              </span>
            </p>
            <p className="mt-2">
              Top for a day, by Abhigyan Saikia, India ·{" "}
              <a
                href="mailto:hello@topforaday.com"
                className="hover:text-foreground"
              >
                hello@topforaday.com
              </a>
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
            <Link href="/rules" className="hover:text-foreground">
              Rules
            </Link>
            <Link href="/faq" className="hover:text-foreground">
              FAQ
            </Link>
            <Link href="/past-winners" className="hover:text-foreground">
              Past winners
            </Link>
            <Link href="/about" className="hover:text-foreground">
              About
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/refund-policy" className="hover:text-foreground">
              Refund Policy
            </Link>
            <Link href="/cookies" className="hover:text-foreground">
              Cookies
            </Link>
            <a
              href="mailto:hello@topforaday.com"
              className="hover:text-foreground"
            >
              Contact
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              X
            </a>
          </nav>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-sm"
        >
          <span
            className={`mr-2 inline-block size-2 rounded-full ${
              toast.tone === "ok" ? "bg-live" : "bg-primary"
            }`}
          />
          {toast.text}
        </div>
      )}
    </div>
  );
}

function Row({
  e,
  rank,
  minBid,
  onBid,
  onVisit,
}: {
  e: Entry;
  rank: number;
  minBid: number;
  onBid: () => void;
  onVisit: () => void;
}) {
  const tint =
    rank === 1
      ? "bg-primary/15 rounded-2xl"
      : rank === 2
      ? "bg-primary/10 rounded-2xl"
      : rank === 3
      ? "bg-primary/5 rounded-2xl"
      : "border-b border-border";
  return (
    <li
      className={`${tint} ${rank <= 3 ? "mb-3" : ""}`}
      data-testid="rank-row"
    >
      <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3 px-3 py-4 sm:grid-cols-[3rem_3.5rem_minmax(0,1fr)] sm:px-4">
        <span
          className={`text-center text-lg font-semibold ${
            rank <= 3 ? "text-primary" : "text-muted-foreground"
          }`}
        >
          #{rank}
        </span>
        <span
          aria-hidden
          className="hidden size-14 place-items-center rounded-xl bg-card text-xl font-semibold text-foreground sm:grid"
        >
          {e.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate text-[15px] font-medium sm:text-base">
              {e.name} · {e.tagline}
              {e.mine && (
                <span className="ml-2 text-xs font-medium text-primary">
                  you
                </span>
              )}
            </p>
            <span className="shrink-0 text-[15px] font-semibold text-primary sm:text-base">
              {usd(e.bid)}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground sm:truncate">
            {e.description}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{e.category}</span>·
            <span>{e.listed}</span>·
            <a
              href={e.url}
              target="_blank"
              rel="noreferrer"
              onClick={onVisit}
              className="text-foreground hover:underline"
            >
              {e.domain}
            </a>
            ·<span>{e.clicks.toLocaleString("en-US")} clicks</span>·
            <a
              href={e.url}
              target="_blank"
              rel="noreferrer"
              onClick={onVisit}
              className="hover:text-foreground"
            >
              see details
            </a>
            ·
            <button
              type="button"
              onClick={onBid}
              className="font-medium text-primary hover:underline cursor-pointer"
            >
              Bid {usd(minBid)}
            </button>
          </p>
        </div>
      </div>
    </li>
  );
}

function ArchiveList({
  winners,
  compact,
}: {
  winners: PastWinner[];
  compact?: boolean;
}) {
  if (winners.length === 0) {
    return (
      <p className="mt-3 text-xs text-muted-foreground">
        First winner coming soon. Win the first auction and your product will
        be here.
      </p>
    );
  }

  return (
    <ul className={compact ? "mt-3 flex flex-col" : "flex flex-col"}>
      {winners.slice(0, 3).map((w) => (
        <li
          key={w.date + w.name}
          className={`border-b border-border ${compact ? "py-2" : "px-4 py-4"}`}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h3
              className={`min-w-0 truncate font-medium ${
                compact ? "text-[13px]" : "text-base"
              }`}
            >
              <Link
                href={`/past-winners/${w.date}`}
                className="hover:text-primary hover:underline"
              >
                {w.name}
              </Link>
            </h3>
            <span
              className={`shrink-0 font-semibold text-primary ${
                compact ? "text-[13px]" : "text-base"
              }`}
            >
              {usd(w.bid)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {w.date} · {w.clicks.toLocaleString("en-US")} clicks
          </p>
        </li>
      ))}
    </ul>
  );
}
