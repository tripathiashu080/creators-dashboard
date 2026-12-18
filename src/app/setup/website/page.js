
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Image as ImageIcon,
  LockKeyhole,
  CreditCard,
  Link as LinkIcon,
  CalendarDays,
  Send,
  ChevronDown,
  Heart,
  Play,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const themes = [
  { name: "Purple", value: "#6738F5" },
  { name: "Charcoal", value: "#17171B" },
  { name: "Orange", value: "#F45B0B" },
  { name: "Red", value: "#E52D2D" },
];

const fonts = [
  { name: "Geist", value: "Geist, sans-serif" },
  { name: "Figtree", value: "Figtree, sans-serif" },
  { name: "DM Sans", value: "DM Sans, sans-serif" },
  { name: "Urbanist", value: "Urbanist, sans-serif" },
];

export default function WebsiteSetupPage() {
  const router = useRouter();

  const [selectedColor, setSelectedColor] = useState("#6738F5");
  const [selectedFont, setSelectedFont] = useState("Geist, sans-serif");
  const [activeTab, setActiveTab] = useState("Home");

  const creator = {
    firstName: "Aanya",
    lastName: "Kapoor",
    username: "aanya",
    bio: "Yoga teacher & wellness coach. Sharing mindful living, wellness tips and everyday inspiration.",
  };

  const goToDashboard = () => {
    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen bg-[#fafafa] px-4 py-8 sm:px-6 lg:px-10">
      {/* HEADER */}
      <header className="mx-auto mb-8 flex max-w-[1400px] items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19191e] text-white">
            <Sparkles size={17} />
          </div>
          <span className="text-[16px] font-bold text-[#19191e]">
            creators.app
          </span>
        </div>

        <span className="rounded-full border border-[#e8e8eb] bg-white px-3 py-1.5 text-[11px] text-[#77777f]">
          Almost there · 3 of 3
        </span>
      </header>

      {/* PAGE HEADING */}
      <div className="mx-auto mb-8 max-w-[1400px] text-center">
        <h1 className="text-[25px] font-bold tracking-tight text-[#202026] sm:text-[30px]">
          Here's your website
        </h1>
        <p className="mt-2 text-[13px] text-[#85858d]">
          Preview and customize the look — you can always change this later.
        </p>
      </div>

      {/* MAIN CONTENT */}
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">

        {/* WEBSITE PREVIEW */}
        <section className="min-w-0 overflow-hidden rounded-[16px] border border-[#e5e5e8] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)]">

          {/* BROWSER BAR */}
          <div className="flex h-[52px] items-center gap-2 border-b border-[#eeeeef] bg-[#f7f7f5] px-4">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d7d7d7]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d7d7d7]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d7d7d7]" />

            <div className="ml-2 rounded-full border border-[#e9e9e9] bg-white px-4 py-1.5 text-[10px] text-[#77777f]">
              creators.app/{creator.username}
            </div>
          </div>

          {/* WEBSITE NAVIGATION */}
          <div className="flex h-[55px] items-center justify-between border-b border-[#eeeeef] px-5 sm:px-7">
            <div className="flex items-center gap-5">
              {["Home", "Exclusive"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`h-[55px] border-b-2 text-[11px] font-medium transition ${
                    activeTab === tab
                      ? "border-[#222] text-[#222]"
                      : "border-transparent text-[#77777f]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button className="text-[10px] font-medium text-[#444]">
                Log In
              </button>
              <button
                style={{ backgroundColor: selectedColor }}
                className="rounded-md px-4 py-2 text-[10px] font-semibold text-white"
              >
                Join
              </button>
              <Send size={13} className="text-[#555]" />
            </div>
          </div>

          {/* WEBSITE BODY */}
          <div
            className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-6"
            style={{ fontFamily: selectedFont }}
          >
            {/* CREATOR PROFILE */}
            <div className="min-w-0">
              <div className="relative h-[180px] overflow-hidden rounded-xl bg-gradient-to-br from-[#b9c4d1] via-[#d9c4b5] to-[#e4d5c8]">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white/40">
                      <span className="text-4xl font-bold text-white">
                        {creator.firstName[0]}
                      </span>
                    </div>
                    <span className="mt-2 block text-[10px] font-medium text-white">
                      Creator cover
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative -mt-6 px-3 text-center">
                <div
                  className="mx-auto flex h-[52px] w-[52px] items-center justify-center rounded-full border-[3px] border-white bg-[#dedee2] text-lg font-bold text-[#555]"
                  style={{ boxShadow: `0 0 0 2px ${selectedColor}` }}
                >
                  {creator.firstName[0]}
                </div>

                <h2 className="mt-2 text-[14px] font-bold text-[#25252b]">
                  {creator.firstName} {creator.lastName}
                </h2>

                <p className="mt-2 text-[10px] leading-5 text-[#77777f]">
                  {creator.bio}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    style={{ backgroundColor: selectedColor }}
                    className="flex-1 rounded-md px-2 py-2 text-[9px] font-semibold text-white"
                  >
                    Send Enquiry
                  </button>
                  <button className="flex items-center gap-1 rounded-md border border-[#e6e6e8] px-2 py-2 text-[9px]">
                    Connect <ChevronDown size={11} />
                  </button>
                </div>
              </div>

              {/* HIGHLIGHTS */}
              <div className="mt-5 rounded-lg bg-[#f7f7f7] p-3">
                <h3 className="text-[11px] font-semibold text-[#333]">
                  Highlights
                </h3>
                <div className="mt-3 flex justify-between gap-1">
                  {["Yoga", "Recipes", "Studio", "Q&A"].map((item) => (
                    <div key={item} className="text-center">
                      <div className="mx-auto h-7 w-7 rounded-full border border-[#ddd] bg-white" />
                      <span className="mt-1 block text-[8px] text-[#777]">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* POSTS AND CONTENT */}
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                {["All", "Members Only", "Public"].map((item, index) => (
                  <button
                    key={item}
                    style={
                      index === 0
                        ? { backgroundColor: selectedColor }
                        : {}
                    }
                    className={`rounded-full px-3 py-1.5 text-[9px] ${
                      index === 0
                        ? "text-white"
                        : "border border-[#e7e7e9] text-[#666]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <p className="mb-2 text-[10px] font-semibold text-[#555]">
                Recent
              </p>

              {/* POST GRID */}
              <div className="grid grid-cols-3 gap-1">
                <div className="relative row-span-2 flex min-h-[185px] items-center justify-center rounded-lg bg-[#d6d5d1]">
                  <ImageIcon size={17} className="text-[#999]" />
                  <span className="absolute bottom-2 left-2 text-[9px] text-[#777]">
                    Featured post
                  </span>
                </div>
                <div className="flex h-[90px] items-center justify-center rounded-lg bg-[#e1e0dc]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
                <div className="flex h-[90px] items-center justify-center rounded-lg bg-[#cececa]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
                <div className="flex h-[90px] items-center justify-center rounded-lg bg-[#c8c8c5]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
                <div className="flex h-[90px] items-center justify-center rounded-lg bg-[#dededb]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
              </div>

              <p className="mt-3 text-[10px] font-medium text-[#333]">
                Sunday market haul + what's in my studio bag this week
              </p>
              <p className="mt-1 text-[9px] text-[#999]">2h ago</p>

              <div className="mt-4 border-t border-[#eeeeef] pt-3">
                <p className="text-[10px] font-medium text-[#333]">
                  Three things I wish someone told me before my first year of
                  teaching yoga.
                </p>
                <p className="mt-1 text-[9px] text-[#888]">
                  10h ago · Public post
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-1">
                <div className="flex h-[105px] items-center justify-center rounded-lg bg-[#d7d6d3]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
                <div className="flex h-[105px] items-center justify-center rounded-lg bg-[#c9c8c5]">
                  <ImageIcon size={16} className="text-[#999]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMIZATION PANEL */}
        <aside className="space-y-4">

          <div className="rounded-[16px] border border-[#e5e5e8] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] sm:p-6">
            <h2 className="text-[17px] font-bold text-[#25252b]">
              Make it yours
            </h2>

            <p className="mt-2 text-[11px] text-[#85858d]">
              Pick a look for your site. You can change this anytime.
            </p>

            {/* COLORS */}
            <div className="mt-7">
              <h3 className="mb-4 text-[12px] font-medium text-[#44444b]">
                Color
              </h3>

              <div className="flex flex-wrap gap-5">
                {themes.map((theme) => (
                  <button
                    key={theme.name}
                    onClick={() => setSelectedColor(theme.value)}
                    className="flex flex-col items-center gap-2"
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                        selectedColor === theme.value
                          ? "ring-2 ring-[#777] ring-offset-[3px]"
                          : ""
                      }`}
                      style={{ backgroundColor: theme.value }}
                    >
                      {selectedColor === theme.value && (
                        <Check size={16} className="text-white" />
                      )}
                    </span>
                    <span className="text-[10px] text-[#77777f]">
                      {theme.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* FONTS */}
            <div className="mt-7">
              <h3 className="mb-3 text-[12px] font-medium text-[#44444b]">
                Font
              </h3>

              <div className="space-y-2">
                {fonts.map((font) => (
                  <button
                    key={font.name}
                    onClick={() => setSelectedFont(font.value)}
                    className={`flex h-[43px] w-full items-center gap-3 rounded-lg border px-3 text-left transition ${
                      selectedFont === font.value
                        ? "border-[#333] bg-[#f5f5f3]"
                        : "border-[#e9e9e9] bg-[#f7f7f6] hover:border-[#aaa]"
                    }`}
                    style={{ fontFamily: font.value }}
                  >
                    <span className="text-[14px] text-[#777]">Aa</span>
                    <span className="flex-1 text-[11px] text-[#444]">
                      {font.name}
                    </span>
                    {selectedFont === font.value && (
                      <Check size={14} className="text-[#222]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* FEATURES CARD */}
          <div className="rounded-[16px] border border-[#e5e5e8] bg-white p-5 sm:p-6">
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-[12px] text-[#66666e]">
                <ImageIcon size={16} />
                Post exclusive content for your subscribers
              </div>

              <div className="flex items-center gap-3 text-[12px] text-[#66666e]">
                <CreditCard size={16} />
                Sell memberships & one-off unlocks
              </div>

              <div className="flex items-center gap-3 text-[12px] text-[#66666e]">
                <LinkIcon size={16} />
                Replace every other bio link with this one
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ACTION BUTTONS */}
      <div className="mx-auto mt-7 flex max-w-[1400px] flex-col gap-3 sm:flex-row">
        <button
          onClick={goToDashboard}
          style={{ backgroundColor: selectedColor }}
          className="flex h-[48px] items-center justify-center gap-2 rounded-lg px-6 text-[12px] font-semibold text-white transition hover:opacity-90"
        >
          Complete Building the Website
          <ArrowRight size={15} />
        </button>

        <button
          onClick={goToDashboard}
          className="h-[48px] rounded-lg border border-[#e5e5e8] bg-white px-6 text-[12px] font-semibold text-[#44444b] transition hover:bg-[#f5f5f5]"
        >
          Skip to Dashboard
        </button>
      </div>

      <p className="mt-8 text-center text-[10px] text-[#a0a0a7]">
       © 2026 Creators.app. All rights reserved.
      </p>
    </main>
  );
}
