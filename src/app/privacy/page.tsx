import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy - Top for a day",
  description:
    "Privacy Policy for Top for a day: how email OTPs, Stripe card-on-file tokens, IP-hashed click tracking, and Vercel Analytics work, plus how to request deletion.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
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
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/cookies" className="hover:text-foreground">
            Cookies
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs">
            Last updated: 5 December 2026 · Top for a day
          </p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            1. Email Storage &amp; OTP Verification
          </h2>
          <p>
            We store the email address you submit with your bid so we can send a
            6-digit one-time verification code (OTP) before your bid is
            accepted, and to send pre-midnight, winner Pay Now, and outbid
            notifications. OTP codes are stored as cryptographic hashes and
            expire after 10 minutes.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            2. Card on File with Stripe
          </h2>
          <p>
            To prevent fake bids, a card is saved on file with Stripe (with an
            instant-refunded $1 verification check). No card numbers or CVV data
            are ever stored by us — we store only Stripe customer and payment
            method identifiers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            3. Click Tracking, Cookies &amp; Analytics
          </h2>
          <p>
            Product link clicks and daily unique visitors are tracked using a
            one-way daily IP hash so each click counts once per IP per product
            per day without storing raw IP addresses. We use no advertising
            cookies; see our{" "}
            <Link href="/cookies" className="text-primary hover:underline">
              Cookies Policy
            </Link>{" "}
            for details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            4. No Selling Data &amp; Deletion Requests
          </h2>
          <p>
            We never sell your personal data. To request deletion of your email
            or product submission records, contact{" "}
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
