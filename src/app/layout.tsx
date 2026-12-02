import type { Metadata } from "next";
import { Anton, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Top for a day — One Spotlight. Every Day.",
  description:
    "Top for a day is a curated daily spotlight platform where independent products own the homepage for 24 hours.",
  openGraph: {
    title: "Top for a day — One Spotlight. Every Day.",
    description:
      "One homepage spotlight, one product, every day. Built for independent makers and curious visitors.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${ibmPlexMono.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F2F2F0] text-[#111111] font-sans selection:bg-[#2563EB]/20 selection:text-[#111111]">
        {children}
      </body>
    </html>
  );
}
