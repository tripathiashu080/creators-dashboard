
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [currentYear, setCurrentYear] = useState("2026");

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    setToken(searchParams.get("token") || "");
  }, [searchParams]);

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This reset link is invalid.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be 8–72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    // Static demo: no API request or password storage.
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 500);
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

        {success ? (
          <div className="text-center">

            <div className="mx-auto flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#f0f9f2]">
              <CheckCircle2 size={30} className="text-[#27964b]" />
            </div>

            <h1 className="mt-6 text-[19px] font-semibold text-[#202026]">
              Password updated!
            </h1>

            <p className="mt-2 text-[13px] leading-5 text-[#77777f]">
              Your password has been successfully updated.
              You can now log in with your new password.
            </p>

            <button
              type="button"
              onClick={() => router.replace("/login?reset=success")}
              className="mt-7 h-[45px] w-full rounded-lg bg-[#19191e] text-[12px] font-semibold text-white hover:bg-black"
            >
              Back to Log In
            </button>
          </div>
        ) : (
          <>
            <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#f5f5f6]">
              <LockKeyhole size={24} className="text-[#19191e]" />
            </div>

            <h1 className="mt-6 text-[19px] font-semibold text-[#202026]">
              Create a new password
            </h1>

            <p className="mt-2 text-[13px] text-[#77777f]">
              Choose a new password for your Creators.app account.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">

              {/* NEW PASSWORD */}
              <div>
                <label className="mb-2 block text-[12px] font-semibold text-[#292930]">
                  New password
                </label>

                <div className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    className="h-full w-full bg-transparent text-[13px] outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-[10px] text-[#9999a1]">
                  Use 8–72 characters.
                </p>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label className="mb-2 block text-[12px] font-semibold text-[#292930]">
                  Confirm new password
                </label>

                <div className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    required
                    className="h-full w-full bg-transparent text-[13px] outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-[11px] text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !token}
                className="h-[45px] w-full rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:opacity-50"
              >
                {loading ? "Updating..." : "Reset password"}
              </button>
            </form>

            <Link
              href="/login"
              className="mt-6 block text-center text-[12px] font-semibold text-[#55555c] hover:underline"
            >
              Back to Log In
            </Link>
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
