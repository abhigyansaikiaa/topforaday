import { TopForADay } from "@/components/auction/TopForADay";
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  SITE_URL,
  WHAT_IS_TOP_FOR_A_DAY,
} from "@/lib/site-content";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Top for a day",
        url: SITE_URL,
        description: WHAT_IS_TOP_FOR_A_DAY,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/past-winners?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: "Top for a day",
        url: SITE_URL,
        logo: `${SITE_URL}/apple-touch-icon.png`,
        founder: {
          "@type": "Person",
          name: "Abhigyan Saikia",
        },
        address: {
          "@type": "PostalAddress",
          addressCountry: "IN",
        },
        email: "hello@topforaday.com",
        sameAs: ["https://x.com"],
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
        "@type": "Product",
        name: "ClipNote",
        description:
          "Save any video moment as a note — current #1 leader on Top for a day.",
        url: "https://clipnote.app",
        offers: {
          "@type": "Offer",
          price: "47",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: SITE_URL,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TopForADay />
    </>
  );
}
