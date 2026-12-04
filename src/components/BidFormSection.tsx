"use client";

import { useState, type FormEvent } from "react";
import { CATEGORIES, domainOf, formatUsd, useAuction } from "./AuctionProvider";

const INCREMENT_CHIPS = [1, 5, 10, 25, 100];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidUrlOrHandle(raw: string): boolean {
  const trimmed = raw.trim();
  if (/^@[A-Za-z0-9_]{1,30}$/.test(trimmed)) return true;
  return Boolean(domainOf(trimmed));
}

export function BidFormSection() {
  const {
    highestBid,
    nextMinimumBid,
    bidInput: bidAmount,
    setBidInput: setBidAmount,
    quickUrl: productUrl,
    setQuickUrl: setProductUrl,
    formName: productName,
    setFormName: setProductName,
    formCategory: category,
    setFormCategory: setCategory,
    hasUserBid,
    isOutbid,
    outbidMessage,
    submitBid,
  } = useAuction();

  const [pitch, setPitch] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIncrement = (delta: number) => {
    setErrorMsg(null);
    const current = Number(bidAmount);
    const base =
      Number.isFinite(current) && current >= 1 ? current : highestBid;
    setBidAmount(String(Math.floor(base) + delta));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setShowSuccessToast(false);

    const trimmedName = productName.trim();
    const trimmedUrl = productUrl.trim();
    const trimmedPitch = pitch.trim();
    const trimmedEmail = email.trim();
    const numericBid = Number(bidAmount);

    if (!trimmedName || !trimmedUrl || !trimmedPitch || !trimmedEmail) {
      setErrorMsg("All fields are required.");
      return;
    }

    if (!isValidUrlOrHandle(trimmedUrl)) {
      setErrorMsg("URL must be valid (e.g. https://yourproduct.com or @handle).");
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
      setErrorMsg("Bid amount must be a whole USD dollar amount.");
      return;
    }

    if (numericBid < nextMinimumBid) {
      setErrorMsg(
        `Bid must be $1 above current highest (${formatUsd(nextMinimumBid)} minimum).`
      );
      return;
    }

    setIsSubmitting(true);
    const result = submitBid({
      productName: trimmedName,
      productUrl: trimmedUrl,
      pitch: trimmedPitch,
      email: trimmedEmail,
      category,
      amount: numericBid,
    });

    if (!result.ok) {
      setErrorMsg(result.error || "Unable to submit bid.");
      setIsSubmitting(false);
      return;
    }

    setShowSuccessToast(true);
    setBidAmount(String(numericBid + 1));
    setIsSubmitting(false);
  };

  return (
    <section id="bid-form" className="scroll-mt-28">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-[#E5E5E0] rounded-[12px] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.08em] text-[#111111] font-semibold">
            PLACE YOUR BID
          </h2>
          <span className="font-mono text-[11px] text-[#6B6B6B]">
            MIN $1 · MIN NEXT {formatUsd(nextMinimumBid)}
          </span>
        </div>

        {isOutbid && outbidMessage && (
          <div
            role="alert"
            className="mb-4 border border-[#DC2626] bg-[#DC2626]/5 px-3.5 py-2.5 rounded-[8px] text-xs text-[#DC2626]"
          >
            {outbidMessage}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 border border-[#DC2626] bg-[#DC2626]/5 px-3.5 py-2.5 rounded-[8px] text-xs text-[#DC2626]"
          >
            {errorMsg}
          </div>
        )}

        {showSuccessToast && !isOutbid && (
          <div
            role="status"
            className="mb-4 border border-[#16A34A] bg-[#16A34A]/10 px-3.5 py-2.5 rounded-[8px] text-xs font-medium text-[#15803D]"
          >
            Bid placed, you are in the lead.
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="auction-product-name"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                Product name
              </label>
              <input
                id="auction-product-name"
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="ClipNote"
                className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-3 py-2 text-sm text-[#111111] placeholder:text-[#6B6B6B] rounded-[8px]"
              />
            </div>

            <div>
              <label
                htmlFor="auction-product-url"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                Product URL
              </label>
              <input
                id="auction-product-url"
                type="url"
                required
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://yourproduct.com"
                className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-3 py-2 text-sm text-[#111111] placeholder:text-[#6B6B6B] rounded-[8px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="auction-pitch"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                One-line pitch
              </label>
              <input
                id="auction-pitch"
                type="text"
                required
                maxLength={140}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Turn messy meeting clips into structured notes."
                className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-3 py-2 text-sm text-[#111111] placeholder:text-[#6B6B6B] rounded-[8px]"
              />
            </div>

            <div>
              <label
                htmlFor="auction-category"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                Category
              </label>
              <select
                id="auction-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-3 py-2 text-sm text-[#111111] rounded-[8px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="auction-email"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                Your email
              </label>
              <input
                id="auction-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@yourproduct.com"
                className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none px-3 py-2 text-sm text-[#111111] placeholder:text-[#6B6B6B] rounded-[8px]"
              />
            </div>
          </div>

          <div>
            <div>
              <label
                htmlFor="auction-bid-amount"
                className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] mb-1.5"
              >
                Bid amount (USD)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 font-mono text-sm text-[#6B6B6B]">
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
                  className="w-full bg-white border border-[#E5E5E0] focus:border-[#111111] focus:outline-none pl-7 pr-3 py-2 font-mono text-sm font-semibold text-[#111111] rounded-[8px]"
                />
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-[#6B6B6B]">
                Minimum acceptable bid:{" "}
                <span className="text-[#111111] font-semibold">
                  {formatUsd(nextMinimumBid)}
                </span>
              </p>
              {bidAmount.trim() !== "" &&
                Number.isFinite(Number(bidAmount)) &&
                Number(bidAmount) < nextMinimumBid && (
                  <p className="mt-1 text-[11px] text-[#DC2626]">
                    Must be at least {formatUsd(nextMinimumBid)} ($1 above current highest).
                  </p>
                )}
            </div>
          </div>

          {/* Quick Increment Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {INCREMENT_CHIPS.map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => handleIncrement(delta)}
                className="font-mono text-xs border border-[#111111] bg-white hover:bg-[#F2F2F0] px-3 py-1.5 text-[#111111] rounded-[8px] transition-colors cursor-pointer"
              >
                +${delta}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E5E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs text-[#111111]">
                You only pay if you win. Losers refunded in full.
              </p>
              <p className="font-mono text-[11px] text-[#6B6B6B]">
                Demo mode, no real payments or refunds are processed.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-medium px-6 py-2.5 rounded-[8px] transition-colors cursor-pointer shrink-0"
            >
              {hasUserBid ? "Raise my bid" : "Place Bid"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
