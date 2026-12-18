
"use client";

import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Sparkles,
} from "lucide-react";

export default function Home() {
  return (
    <DashboardLayout>
      <main className="mx-auto w-full max-w-[1400px] space-y-[18px]">

        {/* PAGE HEADING */}
        <header className="mb-4">
          <h1 className="text-[26px] font-semibold tracking-tight text-[#17171b]">
            Bookings
          </h1>
          <p className="mt-1 text-[14px] text-[#77777f]">
            Get booked for 1:1 calls by fans and brands.
          </p>
        </header>

        {/* HERO SECTION */}
        <section className="relative min-h-[346px] overflow-hidden rounded-[20px] bg-[#17171b] px-7 py-10 text-white sm:px-10 sm:py-11 lg:px-12">

          {/* Decorative circles */}
          <div className="pointer-events-none absolute right-[7%] top-1/2 hidden h-[330px] w-[330px] -translate-y-1/2 rounded-full border border-white/[0.09] lg:block" />
          <div className="pointer-events-none absolute right-[10%] top-1/2 hidden h-[250px] w-[250px] -translate-y-1/2 rounded-full border border-white/[0.09] lg:block" />
          <div className="pointer-events-none absolute right-[13%] top-1/2 hidden h-[170px] w-[170px] -translate-y-1/2 rounded-full border border-white/[0.09] lg:block" />

          {/* Hero content */}
          <div className="relative z-10 max-w-[560px]">
            <p className="text-[10px] font-semibold tracking-[0.22em] text-[#aaa9b0]">
              BOOKINGS · 1:1 CALLS
            </p>

            <h2 className="mt-5 text-[30px] font-semibold leading-[1.2] tracking-[-0.7px] sm:text-[34px]">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>

            <p className="mt-4 max-w-[470px] text-[14px] leading-[1.65] text-[#b8b7bf]">
              Fans book paid video or voice calls with you. Brands book calls
              to talk collabs. You set the hours and prices — and approve every
              request.
            </p>

            <Link
              href="/dashboard/availability"
              className="mt-5 inline-flex h-[43px] items-center gap-3 rounded-[11px] bg-white px-5 text-[13px] font-semibold text-[#17171b] transition hover:bg-gray-200"
            >
              Set up bookings
              <ArrowUpRight size={16} />
            </Link>

            <p className="mt-4 text-[11px] text-[#85848d]">
              Takes about 3 minutes. Nothing goes live until you share your link.
            </p>
          </div>

          {/* Floating booking card */}
          <div className="absolute right-[8%] top-1/2 z-10 hidden w-[225px] -translate-y-1/2 rotate-[3deg] rounded-[15px] bg-white p-4 text-[#17171b] shadow-2xl lg:block">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f2f3f5] text-[10px] font-semibold text-gray-600">
                P
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold">Priya Sharma</p>
                <p className="mt-0.5 whitespace-nowrap text-[9px] text-gray-500">
                  Video · 30 min · Thu 4:00 PM
                </p>
              </div>

              <p className="text-[12px] font-bold">₹1,500</p>
            </div>

            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-lg border border-gray-200 py-2 text-[10px] font-semibold">
                Decline
              </button>
              <button className="flex-1 rounded-lg bg-[#17171b] py-2 text-[10px] font-semibold text-white">
                Accept
              </button>
            </div>
          </div>

          {/* Brand collaboration pill */}
          <div className="absolute bottom-[22%] right-[9%] z-10 hidden rounded-full bg-white px-3 py-2 text-[9px] font-semibold text-[#17171b] shadow-lg lg:block">
            ✧ Nike wants a collab call
          </div>
        </section>

        {/* GET STARTED SECTION */}
        <section className="overflow-hidden rounded-[20px] border border-[#e7e7e9] bg-white">

          {/* Progress header */}
          <div className="flex min-h-[59px] flex-wrap items-center justify-between gap-3 border-b border-[#ededee] px-6 py-4 sm:px-7">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#77777f]">
              GET STARTED · 2 STEPS + 2 OPTIONAL
            </p>

            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="h-[3px] w-6 rounded-full bg-[#e2e2e5]" />
                <span className="h-[3px] w-6 rounded-full bg-[#e2e2e5]" />
              </div>
              <span className="text-[10px] text-[#77777f]">
                0 of 2 done
              </span>
            </div>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2">

            {/* Step 1 */}
            <div className="p-6 sm:p-7">
              <div className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#f3f4f6] text-[11px] font-semibold text-[#55555c]">
                1
              </div>

              <h3 className="mt-3 text-[14px] font-semibold text-[#17171b]">
                Set your hours & prices
              </h3>

              <p className="mt-2 max-w-[430px] text-[12px] leading-[1.6] text-[#77777f]">
                Pick when people can book you and what each call costs — all on
                one page.
              </p>

              <Link
                href="/dashboard/availability"
                className="mt-5 inline-flex h-[30px] items-center gap-2 rounded-[8px] bg-[#17171b] px-3 text-[10px] font-semibold text-white transition hover:bg-gray-800"
              >
                <CalendarDays size={12} />
                Set hours & prices
              </Link>
            </div>

            {/* Step 2 */}
            <div className="border-t border-[#ededee] p-6 sm:p-7 md:border-l md:border-t-0">
              <div className="flex h-[27px] w-[27px] items-center justify-center rounded-[8px] bg-[#f3f4f6] text-[11px] font-semibold text-[#55555c]">
                2
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <h3 className="text-[14px] font-semibold text-[#17171b]">
                  Let AI take brand calls
                </h3>

                <span className="rounded-full bg-[#f2f2f4] px-2 py-1 text-[9px] text-[#66666d]">
                  Optional
                </span>
              </div>

              <p className="mt-2 max-w-[430px] text-[12px] leading-[1.6] text-[#77777f]">
                Your AI agent talks in your voice, finds out budget and timeline,
                and sends you a summary.
              </p>
            </div>
          </div>
        </section>
      </main>
    </DashboardLayout>
  );
}
