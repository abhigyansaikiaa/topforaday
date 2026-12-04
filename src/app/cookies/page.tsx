import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookies Policy - Top for a day",
  description:
    "Cookies Policy for Top for a day: learn about essential session storage, privacy-friendly Vercel Analytics, zero advertising cookies, and how to opt out.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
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
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Cookies Policy
          </h1>
          <p className="mt-1 text-xs">Last updated: 5 December 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            1. Cookies We Use
          </h2>
          <p>
            Top for a day uses only strictly necessary technical cookies or
            Stripe Checkout cookies during payment processing. We do not use any
            advertising, retargeting, or third-party ad-network cookies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            2. Vercel Analytics
          </h2>
          <p>
            We use privacy-first Vercel Analytics to measure aggregate page
            views and performance without cross-site tracking cookies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            3. How to Opt Out
          </h2>
          <p>
            You can block or clear cookies anytime in your browser settings, or
            enable Global Privacy Control (GPC) / Do Not Track. Email{" "}
            <a
              href="mailto:hello@topforaday.com"
              className="text-primary hover:underline"
            >
              hello@topforaday.com
            </a>{" "}
            with any questions.
          </p>
        </section>
      </main>
    </div>
  );
}
