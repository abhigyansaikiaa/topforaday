import { NextResponse } from "next/server";

export async function GET() {
  const now = Date.now();
  return NextResponse.json(
    {
      serverNowMs: now,
      utcDate: new Date(now).toISOString().slice(0, 10),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
