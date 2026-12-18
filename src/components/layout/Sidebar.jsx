
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  X,
  Home,
  CalendarDays,
  MessageCircle,
  ChartNoAxesColumn,
  Handshake,
  Zap,
  CalendarClock,
  Wallet,
  BookOpen,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  LogOut,
  LoaderCircle,
} from "lucide-react";

const menuItems = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Home", icon: Home, href: "/dashboard" },
      { name: "Bookings", icon: CalendarDays, href: "/dashboard/bookings" },
      { name: "Messages", icon: MessageCircle, href: "/dashboard/messages" },
      { name: "Analytics", icon: ChartNoAxesColumn, href: "/dashboard/analytics" },
    ],
  },
  {
    title: "MAIN",
    items: [
      { name: "Brands & Work", icon: Handshake, href: "/dashboard/brands", badge: 3 },
      { name: "DM Automation", icon: Zap, href: "/dashboard/dm-automation" },
      { name: "Scheduling Posts", icon: CalendarClock, href: "/dashboard/scheduling" },
    ],
  },
  {
    title: "MORE",
    items: [
      { name: "Wallet & Earnings", icon: Wallet, href: "/dashboard/wallet" },
      { name: "Learn & Earn", icon: BookOpen, href: "/dashboard/learn" },
    ],
  },
];

const defaultProfile = {
  firstName: "",
  lastName: "",
  name: "Creator",
  username: "",
  email: "",
  photo: "",
  profilePhoto: "",
};

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [profile, setProfile] = useState(defaultProfile);
  const [profileLoading, setProfileLoading] = useState(true);

  // Load profile from authenticated API.
  const loadProfile = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        if (response.status === 401) {
          setProfile(defaultProfile);
        }
        return;
      }

      const data = await response.json();
      const user = data?.user;

      if (!user) return;

      const updatedProfile = {
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        name:
          user.name ||
          `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
          "Creator",
        username: user.username || "",
        email: user.email || "",
        photo: user.profilePhoto || "",
        profilePhoto: user.profilePhoto || "",
      };

      setProfile(updatedProfile);

      // Keep local cache synchronized.
      localStorage.setItem(
        "creator-profile",
        JSON.stringify({
          ...user,
          ...updatedProfile,
          completed: Boolean(user.username),
        })
      );
    } catch (error) {
      console.error("Unable to load creator profile:", error);

      // Use cached data if the API temporarily fails.
      try {
        const saved = localStorage.getItem("creator-profile");

        if (saved) {
          const cached = JSON.parse(saved);

          setProfile((current) => ({
            ...current,
            ...cached,
            photo: cached.profilePhoto || cached.photo || "",
          }));
        }
      } catch (cacheError) {
        console.error("Unable to read cached profile:", cacheError);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Fetch profile when Sidebar mounts.
  useEffect(() => {
    let active = true;

    async function initializeProfile() {
      setProfileLoading(true);
      await loadProfile();
    }

    initializeProfile();

    function handleProfileUpdated() {
      loadProfile();
    }

    window.addEventListener(
      "creator-profile-updated",
      handleProfileUpdated
    );

    window.addEventListener("storage", handleProfileUpdated);

    return () => {
      active = false;
      window.removeEventListener(
        "creator-profile-updated",
        handleProfileUpdated
      );
      window.removeEventListener("storage", handleProfileUpdated);
    };
  }, [loadProfile]);

  // Reset transient UI state on navigation.
  useEffect(() => {
    setLoggingOut(false);
    setLogoutError("");
  }, [pathname]);

  const initials =
    `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`
      .toUpperCase() || "CR";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      localStorage.removeItem("creator-profile");
      localStorage.removeItem("creator-profile-draft");

      setProfile(defaultProfile);

      window.dispatchEvent(
        new Event("creator-profile-updated")
      );

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      setLogoutError(
        error.message || "Unable to log out. Please try again."
      );

      setLoggingOut(false);
    }
  }

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex h-screen shrink-0
        flex-col overflow-y-auto border-r border-[#d9dce3]
        bg-[#f5f6fa] px-5 pb-6 pt-6
        transition-transform duration-300 ease-in-out
        md:sticky md:top-0 md:z-30 md:w-[344px]
        md:max-w-none md:translate-x-0 md:shadow-none
        ${isOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"}
      `}
    >
      {/* HEADER */}
      <div className="mb-7 flex items-center justify-between">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex items-center gap-2"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#17171b] text-white">
            *
          </span>

          <span className="text-[16px] font-semibold tracking-tight text-[#24252a]">
            Creators.app
          </span>
        </Link>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-200 md:hidden"
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>

      {/* WEBSITE CARD */}
      <div className="mb-6">
        <p className="mb-3 px-1 text-[11px] font-medium text-[#858894]">
          YOUR WEBSITE
        </p>

        <Link
          href="/dashboard/booking-links"
          onClick={onClose}
          className="flex h-[57px] items-center gap-3 rounded-[13px] border border-[#e1e3e9] bg-white px-3"
        >
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#252529] text-[11px] font-medium text-white">
              {initials}
            </div>
          )}

          <span className="flex-1 truncate text-[13px] font-medium text-[#303139]">
            creators.app/{profile.username || "username"}
          </span>

          <ChevronRight size={17} className="text-[#858894]" />
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1">
        {menuItems.map((group) => (
          <div key={group.title} className="mb-7">
            <p className="mb-3 px-2 text-[11px] font-medium text-[#858894]">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`
                      flex h-[43px] w-full items-center gap-3
                      rounded-[10px] border px-3 text-[14px]
                      transition-colors
                      ${
                        active
                          ? "border-[#e0e1e5] bg-white font-medium text-[#202127]"
                          : "border-transparent text-[#444650] hover:bg-white/70"
                      }
                    `}
                  >
                    <Icon
                      size={16}
                      strokeWidth={1.7}
                      className="shrink-0 text-[#50535d]"
                    />

                    <span className="flex-1">{item.name}</span>

                    {item.badge && (
                      <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e5484d] px-1 text-[10px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* PROFILE + LOGOUT */}
      <div className="mt-auto">
        <Link
          href="/complete-profile"
          onClick={onClose}
          className="flex min-h-[64px] items-center gap-3 rounded-[13px] border border-[#e0e2e8] bg-white px-3 py-2 transition hover:bg-gray-50"
        >
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#29292d] text-[11px] font-medium text-white">
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-[#25262b]">
              {profileLoading
                ? "Loading profile..."
                : profile.name || "Creator"}
            </p>

            <p className="mt-1 truncate text-[10px] text-[#858894]">
              {profile.email || "Complete your profile"}
            </p>
          </div>

          <div className="flex flex-col gap-0.5 text-[#777984]">
            <ChevronUp size={14} />
            <ChevronDown size={14} />
          </div>
        </Link>

        {logoutError && (
          <p role="alert" className="mt-2 px-2 text-[11px] text-red-600">
            {logoutError}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-3 flex h-[43px] w-full items-center gap-3 rounded-[10px] border border-transparent px-3 text-[13px] font-medium text-[#66666f] transition hover:border-[#f0dada] hover:bg-[#fff1f1] hover:text-[#d14343] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loggingOut ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <LogOut size={17} />
          )}

          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    </aside>
  );
}
