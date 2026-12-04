// Pure auction rules for the single-spot daily auction (client-side demo).
export type Entry = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  domain: string;
  url: string;
  listed: string;
  clicks: number;
  bid: number;
  /** Sequence of the bid that set `bid`; lower = earlier, wins ties. */
  seq: number;
  mine?: boolean;
};

export const MIN_START_BID = 1;

export function rankEntries(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => b.bid - a.bid || a.seq - b.seq);
}

export function highestBid(entries: Entry[]): number {
  return entries.reduce((m, e) => Math.max(m, e.bid), 0);
}

export function minNextBid(entries: Entry[]): number {
  return Math.max(MIN_START_BID, highestBid(entries) + 1);
}

/** Milliseconds until the next 00:00 UTC after `now`. */
export function msUntilMidnightUTC(now: number): number {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return next - now;
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function domainOf(url: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    if (!u.hostname.includes(".")) return null;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export type BidInput = {
  name: string;
  url: string;
  pitch: string;
  email: string;
  amount: number;
  category: string;
};

export function validateBid(
  input: BidInput,
  minimum: number
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) errors["name"] = "Enter a product name.";
  const handle = /^@[A-Za-z0-9_]{1,30}$/.test(input.url.trim());
  if (!handle && !domainOf(input.url.trim())) {
    errors["url"] = "Enter a valid URL or @handle.";
  }
  if (input.pitch.trim().length < 4) {
    errors["pitch"] = "Enter a one-line pitch.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors["email"] = "Enter a valid email.";
  }
  if (!Number.isFinite(input.amount) || !Number.isInteger(input.amount)) {
    errors["amount"] = "Enter a whole dollar amount.";
  } else if (input.amount < minimum) {
    errors["amount"] = `Minimum bid is $${minimum}.`;
  }
  return errors;
}

export function timeAgo(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}
