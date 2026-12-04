import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/site-content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return {
    title: `${date} Winner - Past Winners - Top for a day`,
    description: `Archive entry for the ${date} Top for a day daily product auction winner, winning bid in USD, and verified homepage clicks.`,
    alternates: { canonical: `/past-winners/${date}` },
  };
}

async function WinnerDetailContent({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const admin = createAdminSupabaseClient();

  const { data: row } = admin
    ? await admin
        .from("winners")
        .select(
          "date_utc, winning_amount, clicks, products(name, url, pitch)"
        )
        .eq("date_utc", date)
        .not("paid_at", "is", null)
        .maybeSingle()
    : { data: null };

  if (!row) notFound();

  const prod = Array.isArray(row.products) ? row.products[0] : row.products;
  const winner = {
    slug: row.date_utc,
    date: row.date_utc,
    name: prod?.name || "Winner",
    tagline: prod?.pitch || "",
    url: prod?.url || "",
    bid: row.winning_amount,
    clicks: row.clicks ?? 0,
  };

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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
          {winner.url && (
            <span>
              Link:{" "}
              <a
                href={winner.url}
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline"
              >
                {winner.url}
              </a>
            </span>
          )}
          <span>
            Verified clicks:{" "}
            <strong className="text-foreground">
              {winner.clicks.toLocaleString("en-US")}
            </strong>
          </span>
        </div>
      </div>
    </>
  );
}

export default function PastWinnerDetailPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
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
        <Suspense
          fallback={
            <div className="rounded-xl border border-border bg-card p-6 text-xs">
              Loading winner archive...
            </div>
          }
        >
          <WinnerDetailContent params={params} />
        </Suspense>

        <p>
          <Link href="/" className="text-primary hover:underline">
            ← Bid for today&apos;s homepage spotlight
          </Link>
        </p>
      </main>
    </div>
  );
}
