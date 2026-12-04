import type { Metadata, Viewport } from "next";
import { Geist_Mono, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  themeColor: "#F2F2F0",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://topforaday.vercel.app"),
  title:
    "Top for a day - One Homepage, One Winner, Every Day | Daily Product Auction",
  description:
    "Bid for the homepage spotlight. One product wins Top for a day for 24 hours. Highest bid at midnight UTC wins. No money held, losers pay nothing.",
  keywords: [
    "daily auction",
    "pay to rank",
    "outbid",
    "product spotlight",
    "indie product launch",
    "top for a day",
    "daily product auction",
    "bid for homepage",
    "outbid.lol alternative",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title:
      "Top for a day - One Homepage, One Winner, Every Day | Daily Product Auction",
    description:
      "Bid for the homepage spotlight. One product wins Top for a day for 24 hours. Highest bid at midnight UTC wins. No money held, losers pay nothing.",
    url: "https://topforaday.vercel.app",
    siteName: "Top for a day",
    type: "website",
    images: [
      {
        url: "https://topforaday.vercel.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "Top for a day — One homepage, one winner, every day",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Top for a day - One Homepage, One Winner, Every Day | Daily Product Auction",
    description:
      "Bid for the homepage spotlight. One product wins Top for a day for 24 hours. Highest bid at midnight UTC wins. No money held, losers pay nothing.",
    images: ["https://topforaday.vercel.app/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
