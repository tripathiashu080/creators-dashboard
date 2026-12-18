
"use client";

import { useEffect, useState } from "react";
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  Share2,
  CalendarDays,
  Clock3,
  IndianRupee,
  Globe,
  Info,
} from "lucide-react";

export default function BookingLinksPage() {
  const [bookingLink, setBookingLink] = useState("http://localhost:3000/book");
  const [copied, setCopied] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    setBookingLink(`${window.location.origin}/book`);
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(bookingLink);
      setCopied(true);
      setShareMessage("Booking link copied successfully.");

      setTimeout(() => setCopied(false), 2500);
    } catch {
      setShareMessage("Unable to copy. Please copy the link manually.");
    }
  }

  function handlePreview() {
    window.open(bookingLink, "_blank", "noopener,noreferrer");
  }

  async function handleShare() {
    const shareData = {
      title: "Book a session with Aanya Sharma",
      text: "Book a one-on-one consultation with Aanya Sharma.",
      url: bookingLink,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(bookingLink);
        setShareMessage("Sharing is unavailable. Link copied instead.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setShareMessage("Unable to share the booking link.");
      }
    }
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-4 py-6 text-gray-900 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="mb-8">
          <p className="mb-2 text-sm text-gray-500">
            Creator Dashboard / Booking Links
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Booking Links
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Share your booking page and let customers schedule sessions
            with you.
          </p>
        </header>

        {/* Main booking link card */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100">
                <Link2 size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  Your booking page
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  This is the link customers can use to book a session.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <label
                htmlFor="booking-link"
                className="mb-2 block text-sm font-semibold"
              >
                Public booking URL
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-gray-300 bg-gray-50 px-3 py-3">
                  <Globe
                    size={17}
                    className="shrink-0 text-gray-400"
                  />

                  <input
                    id="booking-link"
                    readOnly
                    value={bookingLink}
                    onFocus={(event) => event.target.select()}
                    className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none"
                  />
                </div>

                <button
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>

              {shareMessage && (
                <p
                  role="status"
                  className="mt-3 text-sm text-green-700"
                >
                  {shareMessage}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handlePreview}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:bg-gray-50"
              >
                <ExternalLink size={17} />
                Preview booking page
              </button>

              <button
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold transition hover:bg-gray-50"
              >
                <Share2 size={17} />
                Share booking link
              </button>
            </div>
          </div>

          {/* Booking page information */}
          <div className="p-5 sm:p-7">
            <h3 className="mb-4 font-bold">
              What's included in your booking page?
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-gray-100 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                  <CalendarDays size={18} />
                </div>
                <p className="font-semibold">Live availability</p>
                <p className="mt-1 text-sm leading-5 text-gray-500">
                  Customers can view your available dates and time slots.
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                  <Clock3 size={18} />
                </div>
                <p className="font-semibold">30-minute session</p>
                <p className="mt-1 text-sm leading-5 text-gray-500">
                  Customers can request a one-on-one consultation.
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                  <IndianRupee size={18} />
                </div>
                <p className="font-semibold">₹999 per session</p>
                <p className="mt-1 text-sm leading-5 text-gray-500">
                  Your current consultation booking price.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Info size={19} />
            </div>

            <div>
              <h3 className="font-bold">How it works</h3>

              <ol className="mt-3 space-y-3 text-sm leading-6 text-gray-600">
                <li>
                  <span className="font-semibold text-gray-900">1.</span>{" "}
                  Copy your public booking link.
                </li>
                <li>
                  <span className="font-semibold text-gray-900">2.</span>{" "}
                  Share it on your social media, website or with customers.
                </li>
                <li>
                  <span className="font-semibold text-gray-900">3.</span>{" "}
                  Customers select an available date and submit their booking.
                </li>
                <li>
                  <span className="font-semibold text-gray-900">4.</span>{" "}
                  Manage incoming requests from your Bookings dashboard.
                </li>
              </ol>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
