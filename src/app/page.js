
"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Globe2,
  Heart,
  Menu,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: Globe2,
    title: "Your own creator website",
    description:
      "Bring your content, community and links together in one beautiful place with your own personal URL.",
  },
  {
    icon: CalendarDays,
    title: "Bookings that pay",
    description:
      "Let fans and brands book time with you. Set your availability, choose your prices and manage requests.",
  },
  {
    icon: MessageCircle,
    title: "Build real connections",
    description:
      "Give your audience a direct way to reach you and create stronger relationships with your community.",
  },
  {
    icon: Zap,
    title: "Work smarter with AI",
    description:
      "Save time on repetitive tasks and explore AI-powered tools designed to support your creator business.",
  },
];

const benefits = [
  "Your own customizable creator website",
  "Paid 1:1 calls with fans and brands",
  "Manage bookings from one dashboard",
  "Build and grow your creator business",
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#202024]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-[#eeeeef] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#19191e] text-white">
              <Sparkles size={19} />
            </span>
            <span className="text-[18px] font-bold tracking-[-0.7px]">
              creators<span className="text-[#77777f]">.app</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            <a href="#features" className="text-[13px] text-[#66666e] transition hover:text-black">
              Features
            </a>
            <a href="#how-it-works" className="text-[13px] text-[#66666e] transition hover:text-black">
              How it works
            </a>
            <a href="#about" className="text-[13px] text-[#66666e] transition hover:text-black">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2.5 text-[13px] font-medium text-[#33333a] transition hover:bg-[#f5f5f6]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-[42px] items-center gap-2 rounded-[9px] bg-[#19191e] px-5 text-[13px] font-semibold text-white transition hover:bg-black"
            >
              Join as a Creator
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#eeeeef] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#eeeeef] bg-white px-5 py-5 md:hidden">
            <nav className="flex flex-col gap-4">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#55555c]">
                Features
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#55555c]">
                How it works
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-sm text-[#55555c]">
                About
              </a>
              <div className="flex gap-3 border-t border-[#eeeeef] pt-4">
                <Link href="/login" className="flex-1 rounded-lg border border-[#e5e5e7] py-3 text-center text-sm font-medium">
                  Sign in
                </Link>
                <Link href="/signup" className="flex-1 rounded-lg bg-[#19191e] py-3 text-center text-sm font-semibold text-white">
                  Join as a Creator
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative px-5 pb-16 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
        <div className="pointer-events-none absolute left-1/2 top-20 h-[440px] w-[700px] -translate-x-1/2 rounded-full bg-[#f4f2ff] opacity-70 blur-[100px]" />

        <div className="relative mx-auto max-w-[850px] text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#eae8f2] bg-white px-3.5 py-2 shadow-sm">
            <Sparkles size={13} className="text-[#7552ed]" />
            <span className="text-[10px] font-semibold tracking-[0.13em] text-[#686475]">
              YOUR CREATOR BUSINESS STARTS HERE
            </span>
          </div>

          <h1 className="mx-auto mt-7 max-w-[800px] text-[42px] font-semibold leading-[1.08] tracking-[-2px] text-[#202024] sm:text-[58px] sm:tracking-[-2.8px] lg:text-[68px]">
            Turn your influence
            <br className="hidden sm:block" />
            into <span className="text-[#7552ed]">your own business.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-[610px] text-[15px] leading-[1.8] text-[#777780] sm:text-[17px]">
            Your website, your community, your bookings and your earnings —
            everything you need to build a creator business, all in one place.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex h-[49px] w-full items-center justify-center gap-3 rounded-[10px] bg-[#19191e] px-7 text-[13px] font-semibold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-black sm:w-auto"
            >
              Get Started for Free
              <ArrowRight size={16} />
            </Link>
            <a
              href="#features"
              className="inline-flex h-[49px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#dedee2] bg-white px-7 text-[13px] font-semibold text-[#33333a] transition hover:bg-[#f8f8f9] sm:w-auto"
            >
              Explore Features
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#85858d]">
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#7552ed]" />
              Easy to set up
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#7552ed]" />
              Your own creator page
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} className="text-[#7552ed]" />
              Manage everything in one place
            </span>
          </div>
        </div>

        {/* PRODUCT PREVIEW */}
        <div className="relative mx-auto mt-16 max-w-[1050px] sm:mt-20">
          <div className="absolute -inset-5 rounded-[30px] bg-gradient-to-b from-[#f1efff] to-transparent blur-2xl" />

          <div className="relative overflow-hidden rounded-[17px] border border-[#e7e7ea] bg-white shadow-[0_25px_80px_rgba(25,25,30,0.10)]">
            <div className="flex h-[49px] items-center justify-between border-b border-[#eeeeef] px-4 sm:px-6">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#f1a5a5]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#f1d18b]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#9bdaa8]" />
              </div>
              <span className="rounded-full bg-[#f5f5f6] px-4 py-1.5 text-[10px] text-[#77777f]">
                creators.app/yourname
              </span>
              <span className="hidden text-[10px] text-[#85858d] sm:block">
                Creator website preview
              </span>
            </div>

            <div className="grid gap-5 bg-[#fafafa] p-4 sm:grid-cols-[0.9fr_1.5fr_0.85fr] sm:gap-4 sm:p-7">
              {/* Creator card */}
              <div className="rounded-xl border border-[#ededee] bg-white p-4">
                <div className="h-[115px] rounded-lg bg-gradient-to-br from-[#dcd6f5] via-[#eeeaf9] to-[#e5e5e8]" />
                <div className="mx-auto -mt-7 flex h-[57px] w-[57px] items-center justify-center rounded-full border-[3px] border-white bg-[#292930] text-lg font-semibold text-white">
                  Y
                </div>
                <div className="mt-2 text-center">
                  <p className="text-[13px] font-semibold">Your Creator Name</p>
                  <p className="mt-1 text-[10px] text-[#85858d]">Creator · Your niche</p>
                  <p className="mt-3 text-[10px] leading-5 text-[#77777f]">
                    Share your story, connect with your audience and grow your community.
                  </p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-md bg-[#7552ed] py-2 text-center text-[9px] font-semibold text-white">
                    Follow
                  </div>
                  <div className="rounded-md border border-[#e8e8ea] py-2 text-center text-[9px] font-semibold">
                    Connect
                  </div>
                </div>
              </div>

              {/* Content preview */}
              <div className="min-w-0 rounded-xl border border-[#ededee] bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold">Latest content</p>
                  <span className="text-[9px] text-[#85858d]">View all</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="h-[125px] rounded-lg bg-gradient-to-br from-[#ded8f5] to-[#a9a0ce]" />
                  <div className="grid gap-2">
                    <div className="rounded-lg bg-gradient-to-br from-[#e8e2d9] to-[#c6b9a7]" />
                    <div className="rounded-lg bg-gradient-to-br from-[#dce5e8] to-[#a8bdc5]" />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-2 w-3/4 rounded-full bg-[#ededf0]" />
                  <div className="h-2 w-full rounded-full bg-[#f1f1f3]" />
                  <div className="h-2 w-2/3 rounded-full bg-[#f1f1f3]" />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="h-[56px] rounded-lg bg-[#f5f3fc]" />
                  <div className="h-[56px] rounded-lg bg-[#f5f3fc]" />
                  <div className="h-[56px] rounded-lg bg-[#f5f3fc]" />
                </div>
              </div>

              {/* Booking preview */}
              <div className="rounded-xl border border-[#ededee] bg-white p-4">
                <p className="text-[11px] font-semibold">Work with me</p>
                <p className="mt-1 text-[9px] text-[#85858d]">Book a session</p>
                <div className="mt-4 rounded-lg bg-[#f7f5ff] p-3">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-[#7552ed]" />
                    <span className="text-[10px] font-semibold">1:1 call</span>
                  </div>
                  <p className="mt-2 text-[9px] text-[#77777f]">30 minutes</p>
                  <p className="mt-2 text-[15px] font-bold">₹1,500</p>
                </div>
                <div className="mt-3 rounded-lg bg-[#19191e] py-2.5 text-center text-[9px] font-semibold text-white">
                  Book a session
                </div>
                <div className="mt-4 flex items-center gap-2 text-[9px] text-[#85858d]">
                  <ShieldCheck size={13} />
                  Simple booking experience
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] text-[#9999a0]">
            An example of what your personalized creator website can look like.
          </p>
        </div>
      </section>

    </main>
  );
}
