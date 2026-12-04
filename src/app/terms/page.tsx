import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms - Top for a day",
  description:
    "Terms of Service for Top for a day: daily midnight UTC auction, $1 minimum, no money held, 1-hour winner payment window, content rules, and governing law.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-6 pb-3">
        <Link
          href="/"
          className="text-[22px] font-medium tracking-[-0.04em]"
        >
          Top for a <span className="text-primary">day</span>
        </Link>
        <nav className="flex items-center gap-4 text-xs font-medium text-muted-foreground sm:text-sm">
          <Link href="/" className="hover:text-foreground">
            Auction
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/refund-policy" className="hover:text-foreground">
            Refund Policy
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs">
            Last updated: 5 December 2026 · Top for a day
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            1. Daily Auction &amp; Ranking
          </h2>
          <p>
            Top for a day runs a single-spot daily auction closing at{" "}
            <strong className="text-foreground">00:00 UTC</strong> each day.
            Bidding starts at $1 USD, and every higher bid must be at least $1
            USD above the current highest bid. Higher bid means higher rank; if
            two bids tie on amount, the earlier bid wins.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            2. No Money Held — Only the Winner Pays
          </h2>
          <p>
            No bid money is held upfront and losers pay nothing. Bidders verify
            a card on file with Stripe ($0 SetupIntent with an instant-refunded
            $1 verification check). At midnight UTC, only the winner is billed
            and receives a Pay Now link with a{" "}
            <strong className="text-foreground">1-hour deadline</strong> to
            complete payment and go live for 24 hours.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            3. Runner-Up Fallback &amp; Finality
          </h2>
          <p>
            If the #1 winner does not pay within 1 hour, their bid is marked
            unpaid and the spot moves to the #2 bidder (and #3 if needed, up to
            3 attempts). Once a winner pays, the spotlight goes live for 24
            hours and winning payments are final with no refunds.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            4. Product &amp; Content Rules
          </h2>
          <p>
            Submitted products must be real, live, and accessible at a valid
            HTTP or HTTPS URL. We strictly prohibit NSFW content, link
            shorteners, fake or placeholder products, malware, and deceptive
            redirects. We reserve the right to remove any product that breaks
            these rules.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            5. Payments, Disputes &amp; Governing Law
          </h2>
          <p>
            All payments are processed by Stripe. These terms are governed by
            the laws of India. For billing questions, disputes, or takedown
            requests, email{" "}
            <a
              href="mailto:hello@topforaday.com"
              className="text-primary hover:underline"
            >
              hello@topforaday.com
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
