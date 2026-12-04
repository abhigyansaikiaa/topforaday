export const SITE_URL = "https://topforaday.vercel.app";

export const WHAT_IS_TOP_FOR_A_DAY =
  "Top for a day is a daily auction where one indie product wins the homepage for 24 hours. The highest bid at midnight UTC wins. Bidding is free, no money is held, only the winner pays.";

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Submit your product and bid",
    text: "Enter your product name, URL, pitch, verified email OTP, and a bid starting at $1.",
  },
  {
    step: 2,
    title: "Outbid for a higher rank",
    text: "Higher bid means higher rank. Anyone can outbid you anytime by at least $1, with no money held.",
  },
  {
    step: 3,
    title: "Auction closes at midnight UTC",
    text: "At 00:00 UTC, the highest valid bid wins. On a tie, the earlier bid wins.",
  },
  {
    step: 4,
    title: "Winner pays and goes live for 24 hours",
    text: "Only the winner receives a Pay Now link with 1 hour to pay. Losers pay nothing.",
  },
];

export const HOMEPAGE_RULES = [
  "Minimum starting bid $1.",
  "Outbid by at least $1 to take a higher rank.",
  "Higher bid means higher rank, first come wins on a tie.",
  "Auction closes at midnight UTC, highest valid bid wins.",
  "Winner has 1 hour to pay, if they do not pay the #2 bidder wins. Losers pay nothing, no money held.",
];

export const FAQ_ITEMS = [
  {
    q: "What is Top for a day?",
    a: "Top for a day is a daily auction where one independent product wins the entire homepage spotlight for 24 hours. The highest valid bid at midnight UTC wins.",
  },
  {
    q: "How does the daily auction work?",
    a: "You submit your product, verify your email with a 6-digit OTP, keep a card on file with Stripe, and place a bid starting at $1. Whoever holds #1 at 00:00 UTC wins the next 24 hours on the homepage.",
  },
  {
    q: "How much does it cost to bid?",
    a: "Bidding is free and starts at $1 USD, with no money held upfront. Stripe runs a $0 card-on-file SetupIntent with an instant-refunded $1 verification check.",
  },
  {
    q: "Do losers pay anything?",
    a: "No, losing bidders pay nothing. Only the winning #1 bidder pays after the auction closes at midnight UTC.",
  },
  {
    q: "When does the auction end?",
    a: "Every daily auction closes at midnight UTC (00:00 UTC). A live UTC countdown on the site shows the exact time remaining.",
  },
  {
    q: "How do I know if I won?",
    a: "You receive a reminder email 1 hour before midnight UTC if you are #1, and a Pay Now email at 00:00 UTC the second you win.",
  },
  {
    q: "What happens if the winner does not pay?",
    a: "The winner has 1 hour to complete payment via Stripe Checkout. If they do not pay in time, the spot moves to the #2 bidder, and then #3 if needed.",
  },
  {
    q: "Is Top for a day like outbid.lol?",
    a: "Both rank products by bid in a daily auction, but outbid.lol takes money upfront and never refunds losers. Top for a day holds no money upfront and charges only the winner.",
  },
  {
    q: "Can I bid again tomorrow?",
    a: "Yes, every day at 00:00 UTC a new auction opens at a $1 minimum bid. Any eligible product can compete again.",
  },
  {
    q: "How are clicks counted?",
    a: "Outbound clicks are tracked on the server through a redirect link and counted once per IP hash per product per UTC day.",
  },
];

export const PAST_WINNERS_ARCHIVE = [
  {
    slug: "2026-12-01",
    date: "Dec 1, 2026",
    name: "FormFoundry",
    bid: 212,
    clicks: 8412,
    domain: "formfoundry.io",
    tagline: "Conditional forms for SaaS onboarding without code",
  },
  {
    slug: "2026-11-30",
    date: "Nov 30, 2026",
    name: "QuietInbox",
    bid: 168,
    clicks: 6930,
    domain: "quietinbox.app",
    tagline: "Bundle newsletters into one daily digest email",
  },
  {
    slug: "2026-11-29",
    date: "Nov 29, 2026",
    name: "ShipLog",
    bid: 141,
    clicks: 5277,
    domain: "shiplog.dev",
    tagline: "Automated release notes from GitHub milestones",
  },
];
