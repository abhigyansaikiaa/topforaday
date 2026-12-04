import Link from "next/link";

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
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs">
            Effective December 2026 · Top for a day
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            1. Daily Auction Format
          </h2>
          <p>
            Top for a day runs a single-spot daily auction closing at{" "}
            <strong className="text-foreground">00:00 UTC</strong> each day. The
            minimum starting bid is $1 USD, and every subsequent bid must be at
            least $1 USD higher than the current leading bid.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            2. Winner Spotlight &amp; Refunds
          </h2>
          <p>
            The highest valid, OTP-verified bid at midnight UTC wins the
            homepage spotlight for the following 24 hours. Losing bidders are
            refunded in full automatically once live payments are active.
            Winning bids are final — no refunds are issued to winners.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            3. Product &amp; Content Rules
          </h2>
          <p>
            Submitted products must be real, live, and accessible at a valid
            HTTP or HTTPS URL. We strictly prohibit NSFW content, link
            shorteners, fake or placeholder products, malware, and deceptive
            redirects. We reserve the right to remove any listing that breaks
            these rules.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            4. Payments &amp; Disputes
          </h2>
          <p>
            Payments are processed securely through Stripe (or Dodo Payments
            where applicable). Bid amounts are placed as an authorization hold
            when submitted and captured only for the daily winner at midnight
            UTC. For billing questions or disputes, email{" "}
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
