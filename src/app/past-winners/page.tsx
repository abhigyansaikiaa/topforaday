import type { Metadata } from "next";
import Link from "next/link";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Past Winners - Top for a day",
  description:
    "Browse the daily archive of real Top for a day winners, including winning bid amounts in USD, auction dates, domains, and verified outbound clicks.",
  alternates: { canonical: "/past-winners" },
};

export default async function PastWinnersPage() {
  const admin = createAdminSupabaseClient();
  const { data: rows } = admin
    ? await admin
        .from("winners")
        .select(
          "date_utc, winning_amount, clicks, products(name, url, pitch)"
        )
        .not("paid_at", "is", null)
        .order("date_utc", { ascending: false })
        .limit(50)
    : { data: [] };

  const winners = (rows || []).map((w) => {
    const prod = Array.isArray(w.products) ? w.products[0] : w.products;
    return {
      slug: w.date_utc,
      date: w.date_utc,
      name: prod?.name || "Winner",
      tagline: prod?.pitch || "",
      bid: w.winning_amount,
      clicks: w.clicks ?? 0,
    };
  });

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
            Back to today&apos;s auction
          </Link>
          <Link href="/rules" className="hover:text-foreground">
            Rules
          </Link>
          <Link href="/faq" className="hover:text-foreground">
            FAQ
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6 text-sm text-muted-foreground">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Past Winners
          </h1>
          <p className="mt-1">
            Daily archive of winning indie products featured on Top for a day.
          </p>
        </div>

        {winners.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Winning Bid</th>
                  <th className="px-4 py-3 font-medium">Clicks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {winners.map((w) => (
                  <tr key={w.slug} className="hover:bg-muted/40">
                    <td className="px-4 py-3 whitespace-nowrap">{w.date}</td>
                    <td className="px-4 py-3">
                      <h3 className="font-medium text-foreground">
                        <Link
                          href={`/past-winners/${w.slug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {w.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {w.tagline}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-primary">
                      ${w.bid}
                    </td>
                    <td className="px-4 py-3">
                      {w.clicks.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
            First winner coming soon. Win the first auction and your product
            will be here.
          </div>
        )}
      </main>
    </div>
  );
}
