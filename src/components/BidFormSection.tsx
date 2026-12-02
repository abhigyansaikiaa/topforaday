"use client";

import { useState, type FormEvent } from "react";
import { formatUsd, useAuction } from "./AuctionProvider";

const INCREMENT_CHIPS = [1, 5, 10, 25, 100];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function BidFormSection() {
  const {
    highestBid,
    nextMinimumBid,
    bidInput: bidAmount,
    setBidInput: setBidAmount,
    hasUserBid,
    isOutbid,
    latestUserBid,
    outbidMessage,
    submitBid,
  } = useAuction();

  const [productName, setProductName] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [pitch, setPitch] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIncrement = (delta: number) => {
    setErrorMsg(null);
    const current = Number(bidAmount);
    const base = Number.isFinite(current) && current >= 1 ? current : highestBid;
    setBidAmount(String(Math.floor(base) + delta));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = productName.trim();
    const trimmedUrl = productUrl.trim();
    const trimmedPitch = pitch.trim();
    const trimmedEmail = email.trim();
    const numericBid = Number(bidAmount);

    if (!trimmedName || !trimmedUrl || !trimmedPitch || !trimmedEmail) {
      setErrorMsg("Please fill in all required fields before placing a bid.");
      return;
    }

    if (!isValidHttpUrl(trimmedUrl)) {
      setErrorMsg(
        "Please enter a valid product URL starting with https:// or http://."
      );
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!Number.isFinite(numericBid) || numericBid < 1) {
      setErrorMsg("Minimum bid is $1.");
      return;
    }

    if (!Number.isInteger(numericBid)) {
      setErrorMsg("Please enter a whole-dollar USD amount.");
      return;
    }

    if (numericBid < nextMinimumBid) {
      setErrorMsg(
        `Bid too low. Enter at least ${formatUsd(nextMinimumBid)} ($1 higher than the current ${formatUsd(highestBid)} highest bid).`
      );
      return;
    }

    setIsSubmitting(true);
    const result = submitBid({
      productName: trimmedName,
      productUrl: trimmedUrl,
      pitch: trimmedPitch,
      email: trimmedEmail,
      amount: numericBid,
    });

    if (!result.ok) {
      setErrorMsg(result.error || "Unable to submit bid.");
      setIsSubmitting(false);
      return;
    }

    setSuccessMsg(
      `Bid placed: ${trimmedName} is now leading at ${formatUsd(numericBid)}. Next minimum bid is ${formatUsd(numericBid + 1)}.`
    );
    setBidAmount(String(numericBid + 1));
    setIsSubmitting(false);
  };

  return (
    <section
      id="bid-form"
      className="bg-[#F2F2F0] py-16 sm:py-24 px-4 sm:px-8 border-t border-b border-[#D8D8D5] scroll-mt-20"
    >
      <div className="max-w-[920px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <span className="font-mono text-xs text-[#2563EB] tracking-[0.14em] uppercase block mb-2">
              DAILY AUCTION ENTRY
            </span>
            <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-[-0.02em] text-[#111111] leading-none">
              CLAIM TOMORROW&apos;S SPOTLIGHT
            </h2>
          </div>
          <div className="font-mono text-xs text-[#555555] uppercase">
            CURRENT HIGHEST:{" "}
            <span className="text-[#111111] font-semibold">
              {formatUsd(highestBid)}
            </span>{" "}
            · MIN NEXT:{" "}
            <span className="text-[#2563EB] font-semibold">
              {formatUsd(nextMinimumBid)}
            </span>
          </div>
        </div>

        {/* Subtle Glass-Style Card Matching BPCO Off-White & Black Design */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white/75 backdrop-blur-md border border-[#111111] p-6 sm:p-10 shadow-[8px_8px_0_#D8D8D5]"
        >
          {isOutbid && outbidMessage && (
            <div
              role="alert"
              className="mb-6 border border-[#2563EB] bg-[#2563EB]/5 px-4 py-3 font-mono text-xs text-[#111111]"
            >
              <span className="text-[#2563EB] font-semibold uppercase mr-2">
                OUTBID NOTICE:
              </span>
              {outbidMessage}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mb-6 border border-[#111111] bg-[#111111] px-4 py-3 font-mono text-xs text-white"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && !isOutbid && (
            <div
              role="status"
              className="mb-6 border border-[#111111] bg-[#F2F2F0] px-4 py-3 font-mono text-xs text-[#111111]"
            >
              <span className="text-[#2563EB] font-semibold uppercase mr-2">
                LEADING BID:
              </span>
              {successMsg}
              {latestUserBid && (
                <span className="block mt-1 text-[#555555]">
                  Submitted: {latestUserBid.productName} at $
                  {latestUserBid.amount} (Demo simulation active)
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            <div>
              <label
                htmlFor="auction-product-name"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] mb-2"
              >
                Product name *
              </label>
              <input
                id="auction-product-name"
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. ClipNote"
                className="w-full bg-white border border-[#D8D8D5] focus:border-[#111111] focus:outline-none px-3.5 py-2.5 font-sans text-sm text-[#111111] placeholder:text-[#777777]"
              />
            </div>

            <div>
              <label
                htmlFor="auction-product-url"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] mb-2"
              >
                Product URL *
              </label>
              <input
                id="auction-product-url"
                type="url"
                required
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://yourproduct.com"
                className="w-full bg-white border border-[#D8D8D5] focus:border-[#111111] focus:outline-none px-3.5 py-2.5 font-sans text-sm text-[#111111] placeholder:text-[#777777]"
              />
            </div>
          </div>

          <div className="mb-5">
            <label
              htmlFor="auction-pitch"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] mb-2"
            >
              One-line pitch *
            </label>
            <input
              id="auction-pitch"
              type="text"
              required
              maxLength={140}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Turn messy meeting recordings into searchable action notes."
              className="w-full bg-white border border-[#D8D8D5] focus:border-[#111111] focus:outline-none px-3.5 py-2.5 font-sans text-sm text-[#111111] placeholder:text-[#777777]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
            <div>
              <label
                htmlFor="auction-email"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] mb-2"
              >
                Your email *
              </label>
              <input
                id="auction-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@yourproduct.com"
                className="w-full bg-white border border-[#D8D8D5] focus:border-[#111111] focus:outline-none px-3.5 py-2.5 font-sans text-sm text-[#111111] placeholder:text-[#777777]"
              />
            </div>

            <div>
              <label
                htmlFor="auction-bid-amount"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#111111] mb-2"
              >
                Bid amount (USD) *
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-mono text-sm text-[#555555]">
                  $
                </span>
                <input
                  id="auction-bid-amount"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={bidAmount}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setBidAmount(e.target.value);
                  }}
                  placeholder={String(nextMinimumBid)}
                  className="w-full bg-white border border-[#D8D8D5] focus:border-[#111111] focus:outline-none pl-7 pr-3.5 py-2.5 font-mono text-sm font-semibold text-[#111111]"
                />
              </div>
              <p className="mt-2 font-mono text-[11px] text-[#555555]">
                Minimum acceptable bid:{" "}
                <span className="text-[#111111] font-semibold">
                  {formatUsd(nextMinimumBid)}
                </span>{" "}
                ($1 above current {formatUsd(highestBid)} highest bid)
              </p>
              {bidAmount.trim() !== "" &&
                Number.isFinite(Number(bidAmount)) &&
                Number(bidAmount) < nextMinimumBid && (
                  <p className="mt-1 font-mono text-[11px] text-[#111111] underline decoration-[#2563EB] underline-offset-2">
                    Enter at least {formatUsd(nextMinimumBid)} to place a valid bid.
                  </p>
                )}
            </div>
          </div>

          {/* Quick Increment Chips */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#555555] mr-1">
              Quick add:
            </span>
            {INCREMENT_CHIPS.map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => handleIncrement(delta)}
                className="font-mono text-xs border border-[#D8D8D5] bg-white hover:border-[#111111] hover:bg-[#F2F2F0] px-3 py-1.5 text-[#111111] transition-colors cursor-pointer"
              >
                +${delta}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#D8D8D5]">
            <div className="space-y-1">
              <p className="font-sans text-xs sm:text-sm text-[#111111]">
                You only pay if you win. Losers refunded in full.
              </p>
              <p className="font-mono text-[11px] text-[#777777]">
                Demo mode — no real payments or refunds are processed.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#2563EB] hover:bg-[#111111] disabled:opacity-60 text-white font-mono text-xs sm:text-sm tracking-[0.12em] uppercase px-7 py-3.5 transition-colors cursor-pointer shrink-0"
            >
              {hasUserBid ? "Raise my bid" : "Place Bid"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
