import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PAST_WINNERS_ARCHIVE, SITE_URL } from "@/lib/site-content";

export function generateStaticParams() {
  return PAST_WINNERS_ARCHIVE.map((w) => ({ date: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  const winner = PAST_WINNERS_ARCHIVE.find((w) => w.slug === date);
  if (!winner) {
    return { title: "Past Winner - Top for a day" };
  }
  return {
    title: `${winner.name} (${winner.date}) - Past Winners - Top for a day`,
    description: `${winner.name} won Top for a day on ${winner.date} with a winning bid of $${winner.bid} USD and received ${winner.clicks.toLocaleString("en-US")} verified homepage clicks.`,
    alternates: { canonical: `/past-winners/${winner.slug}` },
  };
}

export default async function PastWinnerDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const winner = PAST_WINNERS_ARCHIVE.find((w) => w.slug === date);
  if (!winner) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Past Winners",
        item: `${SITE_URL}/past-winners`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: winner.name,
        item: `${SITE_URL}/past-winners/${winner.slug}`,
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
            Back to homepage
          </Link>
          <Link href="/past-winners" className="hover:text-foreground">
            All past winners
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm text-muted-foreground">
        <div className="rounded-xl border border-border bg-card p-6 space-y-3">
          <p className="text-xs font-mono text-primary">
            WINNER ARCHIVE · {winner.date}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {winner.name}
          </h1>
          <p className="text-foreground">{winner.tagline}</p>
          <div className="flex flex-wrap gap-6 pt-2 text-xs">
            <span>
              Winning bid:{" "}
              <strong className="text-primary">${winner.bid} USD</strong>
            </span>
            <span>
              Domain: <strong className="text-foreground">{winner.domain}</strong>
            </span>
            <span>
              Verified clicks:{" "}
              <strong className="text-foreground">
                {winner.clicks.toLocaleString("en-US")}
              </strong>
            </span>
          </div>
        </div>

        <p>
          <Link href="/" className="text-primary hover:underline">
            ← Bid for today&apos;s homepage spotlight
          </Link>
        </p>
      </main>
    </div>
  );
}
