import type { Metadata } from "next";
import Link from "next/link";
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  SITE_URL,
  WHAT_IS_TOP_FOR_A_DAY,
} from "@/lib/site-content";

export const metadata: Metadata = {
  title: "FAQ - Top for a day",
  description:
    "Answers to common questions about Top for a day: how the midnight UTC auction works, free bidding with no money held, OTP verification, clicks, and payments.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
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
            name: "FAQ",
            item: `${SITE_URL}/faq`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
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
          <Link href="/rules" className="hover:text-foreground">
            Rules
          </Link>
          <Link href="/past-winners" className="hover:text-foreground">
            Past winners
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 rounded-xl border border-border bg-card p-4 text-foreground">
            <strong>What is Top for a day?</strong> {WHAT_IS_TOP_FOR_A_DAY}
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-base font-medium text-foreground">FAQ</h2>
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="border-b border-border pb-4">
              <h3 className="text-sm font-medium text-foreground">{item.q}</h3>
              <p className="mt-1">{item.a}</p>
            </div>
          ))}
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
