
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Mail, Sparkles } from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState("request");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [currentYear, setCurrentYear] = useState("2026");
  const [resendCountdown, setResendCountdown] = useState(30);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    setEmail(searchParams.get("email") || "");
  }, [searchParams]);

  useEffect(() => {
    if (step !== "inbox" || resendCountdown <= 0) return;

    const timer = setTimeout(() => {
      setResendCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [step, resendCountdown]);

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setEmail(normalizedEmail);
    setResendCountdown(30);
    setStep("inbox");
  }

  function handleEditEmail() {
    setStep("request");
    setError("");
    setNotice("");
  }

  function handleResend() {
    if (resendCountdown > 0) return;

    setResendCountdown(30);
    setNotice("Demo reset link has been resent.");
  }

  function handleDemoReset() {
    router.push("/reset-password?token=demo");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#fafafa] px-4 py-10">

      {/* BRAND */}
      <Link
        href="/"
        className="absolute left-6 top-6 flex items-center gap-2"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19191e] text-white">
          <Sparkles size={17} />
        </span>

        <span className="text-[15px] font-semibold text-[#19191e]">
          Creators.app
        </span>
      </Link>

      {/* CARD */}
      <section className="w-full max-w-[480px] rounded-[22px] border border-[#e8e8ea] bg-white px-7 py-9 shadow-[0_12px_45px_rgba(0,0,0,0.07)] sm:px-10">

        {/* ICON */}
        <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#f5f5f6]">
          {step === "request" ? (
            <Mail size={24} className="text-[#19191e]" />
          ) : (
            <Mail size={24} className="text-[#19191e]" />
          )}
        </div>

        {/* REQUEST RESET LINK */}
        {step === "request" && (
          <>
            <h1 className="mt-6 text-[19px] font-semibold text-[#202026]">
              Reset your password
            </h1>

            <p className="mt-2 text-[13px] text-[#77777f]">
              We'll send a reset link to the email below.
            </p>

            <form onSubmit={handleSubmit} className="mt-7">

              <div className="mb-2 flex items-center justify-between">
                <label className="text-[12px] font-semibold text-[#292930]">
                  Email address
                </label>
              </div>

              <div className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
                <Mail size={16} className="text-[#9999a1]" />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="you@email.com"
                  autoComplete="email"
                  required
                  className="h-full w-full bg-transparent text-[13px] text-[#25252b] outline-none placeholder:text-[#a0a0a7]"
                />
              </div>

              {error && (
                <p role="alert" className="mt-2 text-[11px] text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-5 h-[45px] w-full rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black"
              >
                Send Reset Link
              </button>
            </form>

            <Link
              href="/login"
              className="mt-6 flex items-center justify-center gap-2 text-[12px] font-semibold text-[#55555c] hover:underline"
            >
              <ArrowLeft size={14} />
              Back to Log In
            </Link>
          </>
        )}

        {/* CHECK YOUR INBOX */}
        {step === "inbox" && (
          <>
            <div className="mt-6 flex items-center justify-between rounded-lg bg-[#f5f5f3] px-3.5 py-3">
              <span className="truncate text-[12px] text-[#55555c]">
                {email}
              </span>

              <button
                type="button"
                onClick={handleEditEmail}
                className="ml-3 text-[11px] font-semibold text-[#25252b] hover:underline"
              >
                Edit
              </button>
            </div>

            <h1 className="mt-6 text-[19px] font-semibold text-[#202026]">
              Check your inbox
            </h1>

            <p className="mt-2 text-[13px] leading-5 text-[#77777f]">
              We've sent a password reset link to {email}.
            </p>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mt-5 h-[45px] w-full rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black"
            >
              Back to Log In
            </button>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-1 text-[11px] text-[#85858d]">
              <span>Didn't get it?</span>

              {resendCountdown > 0 ? (
                <span>
                  Resend in{" "}
                  <span className="font-semibold text-[#292930]">
                    00:{String(resendCountdown).padStart(2, "0")}
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-[#19191e] hover:underline"
                >
                  Resend link
                </button>
              )}
            </div>

            {notice && (
              <p role="status" className="mt-3 text-center text-[11px] text-green-700">
                {notice}
              </p>
            )}

            {/* STATIC PROTOTYPE SHORTCUT */}
            <button
              type="button"
              onClick={handleDemoReset}
              className="mt-6 w-full text-[10px] text-[#9999a1] underline underline-offset-2 hover:text-[#19191e]"
            >
              Preview reset password screen
            </button>
          </>
        )}
      </section>

      {/* FOOTER */}
      <p className="absolute bottom-5 text-center text-[10px] text-[#a0a0a7]">
        © {currentYear} Creators.app. All rights reserved.
      </p>
    </main>
  );
}
