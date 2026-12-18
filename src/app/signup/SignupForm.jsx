"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentYear, setCurrentYear] = useState("2026");

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));

    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") || "");
  }, []);

  async function handleSignup(event) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain 8–72 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          router.replace(`/login?email=${encodeURIComponent(normalizedEmail)}`);
          return;
        }

        setError(data.message || "Unable to create your account.");
        return;
      }

      router.replace(
  `/complete-profile?email=${encodeURIComponent(normalizedEmail)}`
);
    } catch (error) {
      console.error("Signup error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafafa] px-4 py-10">
      {/* Background */}

      {/* Brand */}

      <section className="relative z-10 w-full max-w-[480px] rounded-[22px] border border-[#e8e8ea] bg-white px-7 py-9 shadow-[0_12px_45px_rgba(0,0,0,0.07)] sm:px-10">
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="mb-6 flex h-8 w-8 items-center justify-center rounded-full text-[#55555c] transition hover:bg-[#f3f3f4]"
        >
          <ArrowLeft size={17} />
        </button>

        <form onSubmit={handleSignup} className="mt-7">
          {/* Email */}
          <div className="mb-6 flex items-center justify-between rounded-lg bg-[#f5f5f3] px-3.5 py-3">
            {editingEmail ? (
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                autoFocus
                className="min-w-0 flex-1 bg-transparent text-[12px] text-[#55555c] outline-none"
              />
            ) : (
              <span className="truncate text-[12px] text-[#55555c]">
                {email || "No email provided"}
              </span>
            )}

            <button
              type="button"
              onClick={() => setEditingEmail(!editingEmail)}
              className="ml-3 text-[11px] font-semibold text-[#25252b] hover:underline"
            >
              {editingEmail ? "Done" : "Edit"}
            </button>
          </div>

          {/* Password */}
          <label
            htmlFor="password"
            className="mb-2 block text-[12px] font-semibold text-[#292930]"
          >
            Create a password
          </label>

          <div className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dedee2] px-3.5 transition focus-within:border-[#77777f]">
            <LockKeyhole size={15} className="text-[#9999a1]" />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Create a password"
              autoComplete="new-password"
              required
              className="h-full w-full bg-transparent text-[13px] outline-none placeholder:text-[#a0a0a7]"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[#77777f]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <p className="mt-3 text-[11px] text-[#85858d]">
            Use 8+ characters with a mix of letters, numbers and symbols.
          </p>

          {error && (
            <p role="alert" className="mt-3 text-[11px] text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !email}
            className="mt-6 flex h-[45px] w-full items-center justify-center rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-7 border-t border-[#ededee] pt-5 text-center">
          <p className="text-[11px] text-[#85858d]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#19191e] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>

      <p className="absolute bottom-5 text-center text-[10px] text-[#a0a0a7]">
        © {currentYear} Creators.app. All rights reserved.
      </p>
    </main>
  );
}
