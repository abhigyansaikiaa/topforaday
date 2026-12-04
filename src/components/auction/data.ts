import type { Entry } from "@/lib/auction";

export const CATEGORIES = [
  "Productivity",
  "Developer",
  "Marketing",
  "Finance",
  "Analytics",
  "AI",
  "Design",
  "Other",
];

export type Activity = {
  id: string;
  product: string;
  amount: number;
  bidder: string;
  at: number;
};

export const INITIAL_ENTRIES: Entry[] = [];
export const INITIAL_ACTIVITY: Activity[] = [];
export const INITIAL_PAST_WINNERS: {
  date: string;
  name: string;
  bid: number;
  clicks: number;
}[] = [];
