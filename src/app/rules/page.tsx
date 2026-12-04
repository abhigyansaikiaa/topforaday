import type { Metadata } from "next";
import Link from "next/link";
import {
  HOMEPAGE_RULES,
  HOW_IT_WORKS_STEPS,
  SITE_URL,
  WHAT_IS_TOP_FOR_A_DAY,
} from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Rules - Top for a day",
  description:
    "Read the 5 auction rules for Top for a day: $1 minimum bid, outbid by $1, midnight UTC close, tie-breaker examples, 1-hour Pay Now window, and zero cost for losers.",
  alternates: { canonical: "/rules" },
};

export default function RulesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Rules",
            item: `${SITE_URL}/rules`,
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "How Top for a day works",
        description: WHAT_IS_TOP_FOR_A_DAY,
        step: HOW_IT_WORKS_STEPS.map((s) => ({
          "@type": "HowToStep",
          position: s.step,
          name: s.title,
          text: s.text,
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-6 pb-3">
        <Link href="/" className="text-[22px] font-medium tracking-[-0.04em]">
          Top for a <span className="text-primary">day</span>
        </Link>
        <nav className="flex items-center gap-4 text-xs font-medium text-muted-foreground sm:text-sm">
          <Link href="/" className="hover:text-foreground">
            Auction
          </Link>
          <Link href="/faq" className="hover:text-foreground">
            FAQ
          </Link>
          <Link href="/past-winners" className="hover:text-foreground">
            Past winners
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Auction Rules
          </h1>
          <p className="mt-2 rounded-xl border border-border bg-card p-4 text-foreground">
            <strong>What is Top for a day?</strong> {WHAT_IS_TOP_FOR_A_DAY}
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-medium text-foreground">Rules</h2>
          <ol className="list-decimal space-y-2 pl-5">
            {HOMEPAGE_RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-medium text-foreground">
            Ranking &amp; Tie-Breaker Examples
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong className="text-foreground">$48 beats $47:</strong> Higher
              bid always takes the higher rank.
            </li>
            <li>
              <strong className="text-foreground">
                $48 at 10:00 UTC beats $48 at 11:00 UTC:
              </strong>{" "}
              On equal amounts, the earlier timestamp wins (first come wins).
            </li>
            <li>
              <strong className="text-foreground">Unpaid fallback:</strong> If
              the midnight winner does not pay within 1 hour, the #2 bidder
              receives the Pay Now link.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-medium text-foreground">
            How it works
          </h2>
          <ol className="list-decimal space-y-2 pl-5">
            {HOW_IT_WORKS_STEPS.map((s) => (
              <li key={s.step}>
                <strong className="text-foreground">{s.title}:</strong> {s.text}
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
