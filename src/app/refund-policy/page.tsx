import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy - Top for a day",
  description:
    "Top for a day Refund Policy: losers pay nothing, $1 card verification is refunded instantly, and winning payments are final once the 24-hour spotlight begins.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-6 pb-3">
        <Link href="/" className="text-[22px] font-medium tracking-[-0.04em]">
          Top for a <span className="text-primary">day</span>
        </Link>
        <nav className="flex items-center gap-4 text-xs font-medium text-muted-foreground sm:text-sm">
          <Link href="/" className="hover:text-foreground">
            Auction
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Refund Policy
          </h1>
          <p className="mt-1 text-xs">Last updated: 5 December 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            1. Losers Pay Nothing
          </h2>
          <p>
            No bid money is held upfront when you place a bid on Top for a day.
            If you are outbid or do not finish #1 at midnight UTC, you are never
            charged and no refund is needed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            2. $1 Card Verification Refunded Instantly
          </h2>
          <p>
            To prevent fake bids, Stripe runs a $0 SetupIntent with a $1 card
            verification check that is refunded immediately and automatically.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            3. Winners &amp; Failed Payments
          </h2>
          <p>
            Winners pay only after they win at 00:00 UTC via the Pay Now link.
            Once payment is completed and the 24-hour homepage spotlight starts,
            no refunds are issued. If a winner&apos;s payment fails or expires
            after 1 hour, the spot passes to the next highest bidder.
          </p>
        </section>

        <p className="text-xs">
          Questions:{" "}
          <a
            href="mailto:hello@topforaday.com"
            className="text-primary hover:underline"
          >
            hello@topforaday.com
          </a>
        </p>
      </main>
    </div>
  );
}
