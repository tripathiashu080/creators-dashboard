
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  Apple,
  Globe,
  LockKeyhole,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [step, setStep] = useState("email");

  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(30);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [currentYear, setCurrentYear] = useState("2026");

  const otpRefs = useRef([]);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));

    const params = new URLSearchParams(window.location.search);

    if (params.get("reset") === "success") {
      setNotice("Password updated successfully. Please log in.");
    }
  }, []);

  // OTP countdown
  useEffect(() => {
    if (step !== "otp" || countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [step, countdown]);

  // EMAIL CHECK
  async function handleEmailContinue(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to verify email.");
        return;
      }

      setEmail(normalizedEmail);

      if (data.exists) {
        setPassword("");
        setStep("password");
      } else {
        router.push(
          `/signup?email=${encodeURIComponent(normalizedEmail)}`
        );
      }
    } catch (error) {
      console.error("Email check error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // EXISTING EMAIL USER LOGIN
  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      router.replace("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // MOBILE NUMBER
  function handleMobileContinue(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Static demo: move to OTP screen.
    setOtp(["", "", "", "", "", ""]);
    setCountdown(30);
    setStep("otp");

    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 100);
  }

  // OTP INPUT
  function handleOtpChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);

    setOtp((previous) => {
      const updated = [...previous];
      updated[index] = digit;
      return updated;
    });

    setError("");

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  // OTP BACKSPACE
  function handleOtpKeyDown(index, event) {
    if (
      event.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  // OTP PASTE
  function handleOtpPaste(event) {
    event.preventDefault();

    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const updated = Array.from({ length: 6 }, (_, index) => {
      return pasted[index] || "";
    });

    setOtp(updated);
    setError("");

    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  // STATIC OTP VERIFICATION
  function handleVerifyOtp(event) {
    event.preventDefault();
    setError("");

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    if (enteredOtp !== "123456") {
      setError("Invalid verification code. Please try again.");
      return;
    }

    setStep("mobileSuccess");
  }

  // RESEND STATIC OTP
  function handleResendOtp() {
    if (countdown > 0) return;

    setOtp(["", "", "", "", "", ""]);
    setCountdown(30);
    setError("");
    setNotice("Demo OTP is 123456.");

    otpRefs.current[0]?.focus();
  }

  // EDIT EMAIL
  function editEmail() {
    setStep("email");
    setPassword("");
    setError("");
    setNotice("");
  }

  // CHANGE AUTH METHOD
  function changeMethod(method) {
    setStep(method);
    setError("");
    setNotice("");
  }

  // BACK TO MOBILE NUMBER
  function backToMobile() {
    setStep("mobile");
    setOtp(["", "", "", "", "", ""]);
    setCountdown(30);
    setError("");
    setNotice("");
  }

  function handleSocialLogin(provider) {
    setNotice(
      `${provider} authentication is not configured yet. Please continue with email.`
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafafa] px-4 py-10">

      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#f1f1f3] blur-3xl" />
        <div className="absolute -bottom-48 -right-40 h-[480px] w-[480px] rounded-full bg-[#f0f0f2] blur-3xl" />
      </div>

      {/* BRAND */}
      <Link
        href="/"
        className="absolute left-6 top-6 flex items-center gap-2"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19191e] text-white">
          <span className="text-lg">✳</span>
        </span>

        <span className="text-[15px] font-semibold tracking-tight text-[#19191e]">
          Creators.app
        </span>
      </Link>

      {/* AUTHENTICATION CARD */}
      <section className="relative z-10 w-full max-w-[480px] overflow-hidden rounded-[22px] border border-[#e8e8ea] bg-white shadow-[0_12px_45px_rgba(0,0,0,0.07)]">

        <div className="px-7 pb-7 pt-9 sm:px-10 sm:pt-10">

          {/* BACK BUTTON */}
          {step !== "email" && step !== "mobileSuccess" && (
            <button
              type="button"
              onClick={() => {
                if (step === "otp") {
                  backToMobile();
                } else {
                  setStep("email");
                  setPassword("");
                  setError("");
                  setNotice("");
                }
              }}
              className="mb-6 flex h-8 w-8 items-center justify-center rounded-full text-[#55555c] transition hover:bg-[#f3f3f4]"
            >
              <ArrowLeft size={17} />
            </button>
          )}

          {/* LOGO */}
          <div className="mx-auto flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#f5f5f6]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#19191e] text-white">
              <span className="text-xl">✳</span>
            </span>
          </div>

          {/* HEADING */}
          <div className="mt-5 text-center">
            <h1 className="text-[19px] font-semibold tracking-[-0.4px] text-[#202026]">
              {step === "password"
                ? "Welcome back!"
                : step === "otp"
                  ? "Enter verification code"
                  : step === "mobileSuccess"
                    ? "Mobile verified!"
                    : "Welcome to Creators.app"}
            </h1>

            <p className="mt-1.5 text-[12px] text-[#85858d]">
              {step === "password"
                ? "Welcome back! Enter your password to continue."
                : step === "otp"
                  ? `We sent a 6-digit code to +91 ${mobile.slice(0, 5)} ${mobile.slice(5)}.`
                  : step === "mobileSuccess"
                    ? "Your mobile number has been verified successfully."
                    : step === "mobile"
                      ? "Please sign in or sign up below."
                      : "Please sign in or sign up below."}
            </p>
          </div>

          {/* EMAIL SCREEN */}
          {step === "email" && (
            <form onSubmit={handleEmailContinue} className="mt-8">

              <div className="mb-3 flex items-center justify-between">
                <label className="text-[12px] font-semibold text-[#292930]">
                  Email
                </label>

                <button
                  type="button"
                  onClick={() => changeMethod("mobile")}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#55555d] hover:text-black"
                >
                  <Smartphone size={13} />
                  Use Mobile Number
                </button>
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
                disabled={loading}
                className="mt-5 flex h-[45px] w-full items-center justify-center gap-2 rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {loading ? "Checking email..." : "Continue with Email"}
                {!loading && <ArrowRight size={15} />}
              </button>
            </form>
          )}

          {/* EXISTING EMAIL USER PASSWORD SCREEN */}
          {step === "password" && (
            <form onSubmit={handleLogin} className="mt-8">

              <div className="flex items-center justify-between rounded-lg bg-[#f5f5f3] px-3.5 py-3">
                <span className="truncate text-[12px] text-[#55555c]">
                  {email}
                </span>

                <button
                  type="button"
                  onClick={editEmail}
                  className="ml-3 text-[11px] font-semibold text-[#25252b] hover:underline"
                >
                  Edit
                </button>
              </div>

              <label className="mb-2 mt-6 block text-[12px] font-semibold text-[#292930]">
                Enter your password
              </label>

              <div className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
                <LockKeyhole size={15} className="text-[#9999a1]" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-full w-full bg-transparent text-[13px] outline-none placeholder:text-[#a0a0a7]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#77777f]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>

              <div className="mt-3 flex justify-end">
                <Link
                  href={`/forgot-password?email=${encodeURIComponent(email)}`}
                  className="text-[11px] font-semibold text-[#292930] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              {error && (
                <p role="alert" className="mt-2 text-[11px] text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-5 flex h-[45px] w-full items-center justify-center rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Log In"}
              </button>
            </form>
          )}

          {/* MOBILE NUMBER SCREEN */}
          {step === "mobile" && (
            <form onSubmit={handleMobileContinue} className="mt-8">

              <div className="mb-3 flex items-center justify-between">
                <label className="text-[12px] font-semibold text-[#292930]">
                  Mobile number
                </label>

                <button
                  type="button"
                  onClick={() => changeMethod("email")}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#55555d] hover:text-black"
                >
                  <Mail size={13} />
                  Use Email
                </button>
              </div>

              <div className="flex h-[49px] items-center rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
                <span className="border-r border-[#e5e5e7] pr-3 text-[13px] font-medium text-[#292930]">
                  +91
                </span>

                <input
                  type="tel"
                  value={mobile}
                  onChange={(event) => {
                    setMobile(
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    );
                    setError("");
                  }}
                  placeholder="00000 00000"
                  autoComplete="tel-national"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  className="h-full w-full bg-transparent pl-3 text-[13px] text-[#25252b] outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="mt-2 text-[11px] text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-5 flex h-[45px] w-full items-center justify-center rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black"
              >
                Send Code
              </button>
            </form>
          )}

          {/* OTP VERIFICATION SCREEN */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="mt-8">

              <div className="mb-7 flex items-center justify-between rounded-lg bg-[#f5f5f3] px-3.5 py-3">
                <span className="text-[12px] text-[#55555c]">
                  +91 {mobile.slice(0, 5)} {mobile.slice(5)}
                </span>

                <button
                  type="button"
                  onClick={backToMobile}
                  className="text-[11px] font-semibold text-[#25252b] hover:underline"
                >
                  Edit
                </button>
              </div>

              <label className="mb-3 block text-[12px] font-semibold text-[#292930]">
                Enter verification code
              </label>

              <div className="flex justify-between gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    value={digit}
                    onChange={(event) =>
                      handleOtpChange(index, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleOtpKeyDown(index, event)
                    }
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className="h-[50px] min-w-0 flex-1 rounded-lg border border-[#dedee2] bg-white text-center text-[19px] font-semibold text-[#19191e] outline-none transition focus:border-[#19191e] focus:ring-1 focus:ring-[#19191e]"
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>

              <div className="mt-5 flex items-center justify-center text-[11px] text-[#85858d]">
                {countdown > 0 ? (
                  <span>
                    Didn't get a code? Resend in{" "}
                    <span className="font-semibold text-[#292930]">
                      00:{String(countdown).padStart(2, "0")}
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#292930] hover:underline"
                  >
                    <RefreshCw size={12} />
                    Resend Code
                  </button>
                )}
              </div>

              {error && (
                <p role="alert" className="mt-3 text-center text-[11px] text-red-600">
                  {error}
                </p>
              )}

              {notice && (
                <p className="mt-3 text-center text-[11px] text-[#77777f]">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={otp.some((digit) => !digit)}
                className="mt-6 flex h-[45px] w-full items-center justify-center rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#99999f]"
              >
                Verify
              </button>

              <p className="mt-4 text-center text-[10px] text-[#9999a1]">
                Demo OTP: 123456
              </p>
            </form>
          )}

          {/* MOBILE SUCCESS SCREEN */}
          {step === "mobileSuccess" && (
            <div className="mt-8 text-center">

              <div className="mx-auto flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#f0f9f2]">
                <CheckCircle2 size={30} className="text-[#27964b]" />
              </div>

              <h2 className="mt-5 text-[16px] font-semibold text-[#202026]">
                Verification successful
              </h2>

              <p className="mt-2 text-[12px] leading-5 text-[#85858d]">
                Your mobile number +91 {mobile} has been verified.
              </p>

              <button
                type="button"
                onClick={() => router.replace("/dashboard")}
                className="mt-7 flex h-[45px] w-full items-center justify-center gap-2 rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black"
              >
                Continue to Dashboard
                <ArrowRight size={15} />
              </button>

              <p className="mt-4 text-[10px] text-[#9999a1]">
                Static demo only. Real authentication will be connected later.
              </p>
            </div>
          )}

          {notice && step !== "otp" && step !== "mobileSuccess" && (
            <p
              role="status"
              className="mt-4 text-center text-[11px] text-[#77777f]"
            >
              {notice}
            </p>
          )}
        </div>

        {/* SOCIAL SIGN-IN */}
        {step === "email" && (
          <div className="border-t border-[#ededee] px-7 py-7 sm:px-10">

            <button
              type="button"
              onClick={() => handleSocialLogin("Google")}
              className="flex h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#e2e2e5] text-[12px] font-semibold text-[#303038] transition hover:bg-[#f8f8f8]"
            >
              <Globe size={17} />
              Sign in with Google
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin("Apple")}
              className="mt-2.5 flex h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#e2e2e5] text-[12px] font-semibold text-[#303038] transition hover:bg-[#f8f8f8]"
            >
              <Apple size={17} />
              Sign in with Apple
            </button>
          </div>
        )}

        {/* SIGNUP LINK */}
        {step === "email" && (
          <div className="border-t border-[#ededee] px-5 py-4 text-center">
            <p className="text-[11px] text-[#85858d]">
              New to Creators.app?{" "}
              <Link
                href="/signup"
                className="font-semibold text-[#19191e] hover:underline"
              >
                Join as a Creator
              </Link>
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <p className="absolute bottom-5 text-center text-[10px] text-[#a0a0a7]">
        © {currentYear} Creators.app. All rights reserved.
      </p>
    </main>
  );
}
