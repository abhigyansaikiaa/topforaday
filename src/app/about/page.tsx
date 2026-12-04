import type { Metadata } from "next";
import Link from "next/link";
import { HOW_IT_WORKS_STEPS, WHAT_IS_TOP_FOR_A_DAY } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "About - Top for a day",
  description:
    "Learn about Top for a day by Abhigyan Saikia: a daily indie product auction where bidding is free, no money is held, and only the midnight UTC winner pays.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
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
          <Link href="/rules" className="hover:text-foreground">
            Rules
          </Link>
          <Link href="/faq" className="hover:text-foreground">
            FAQ
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            About Top for a day
          </h1>
          <p className="mt-2">{WHAT_IS_TOP_FOR_A_DAY}</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            Who it is for
          </h2>
          <p>
            Top for a day is built for indie makers, solo founders, and small
            software teams launching new tools who want focused homepage
            visibility without fighting crowded social feeds.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            Why it is different from outbid.lol
          </h2>
          <p>
            outbid.lol takes money upfront and never refunds losers. Top for a
            day takes no money upfront — bidding is free with a card on file, and
            only the midnight UTC winner pays.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-foreground">
            How it works
          </h2>
          <ol className="list-decimal space-y-1.5 pl-5">
            {HOW_IT_WORKS_STEPS.map((s) => (
              <li key={s.step}>
                <strong className="text-foreground">{s.title}:</strong> {s.text}
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-1 border-t border-border pt-6 text-xs">
          <p className="text-foreground font-medium">
            Top for a day, by Abhigyan Saikia, India
          </p>
          <p>
            Email:{" "}
            <a
              href="mailto:hello@topforaday.com"
              className="text-primary hover:underline"
            >
              hello@topforaday.com
            </a>{" "}
            ·{" "}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline"
            >
              X
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
