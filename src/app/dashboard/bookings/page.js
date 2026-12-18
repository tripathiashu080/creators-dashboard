
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  CalendarDays,
  Clock3,
  Video,
  Phone,
  IndianRupee,
  ChevronRight,
  MoreHorizontal,
  X,
  Mail,
  Hash,
  RefreshCw,
  Check,
  AlertCircle,
  CalendarClock,
  Copy,
  ExternalLink,
  Sparkles,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function getDateObject(date) {
  if (!date) return null;
  const parsed = new Date(`${date}T12:00:00+05:30`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(date) {
  const parsed = getDateObject(date);
  if (!parsed) return "—";

  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
}

function formatDateLong(date) {
  const parsed = getDateObject(date);
  if (!parsed) return "—";

  return parsed.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
}

function formatEndTime(time, duration = 30) {
  const match = /^(\d{1,2}):(\d{2})\s(AM|PM)$/i.exec(time || "");
  if (!match) return "";

  let hours = Number(match[1]) % 12;
  const minutes = Number(match[2]);

  if (match[3].toUpperCase() === "PM") hours += 12;

  const end = (hours * 60 + minutes + Number(duration || 30)) % 1440;
  const endHours = Math.floor(end / 60);
  const period = endHours >= 12 ? "PM" : "AM";
  const displayHours = endHours % 12 || 12;

  return `${displayHours}:${String(end % 60).padStart(2, "0")} ${period}`;
}

function getBookingDateTime(booking) {
  if (!booking?.date || !booking?.time) return null;

  const match = /^(\d{1,2}):(\d{2})\s(AM|PM)$/i.exec(booking.time);
  if (!match) return getDateObject(booking.date);

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return new Date(
    `${booking.date}T${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}:00+05:30`
  );
}

async function readApiResponse(response) {
  const text = await response.text();

  if (!text) {
    throw new Error(
      `The server returned an empty response (HTTP ${response.status}).`
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `The server returned an invalid response (HTTP ${response.status}).`
    );
  }
}

function InitialAvatar({ name, size = "normal" }) {
  const initial = (name || "C").trim().charAt(0).toUpperCase();

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#f1f2f5] font-semibold text-[#45464d] ${
        size === "small" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs"
      }`}
    >
      {initial}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  helper = "Updated from your bookings",
}) {
  return (
    <div className="group rounded-xl border border-[#e9e9eb] bg-white p-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d5d5da] hover:shadow-[0_5px_18px_rgba(0,0,0,0.04)]">
      <div className="min-h-[76px] rounded-lg bg-[#f7f7f8] p-3.5">
        <div className="flex items-center gap-2 text-[#777982]">
          <span className="rounded-md bg-[#eeeaf5] p-1.5 text-[#8a72a9]">
            <Icon size={14} strokeWidth={1.8} />
          </span>
          <span className="text-[11px] font-medium">{label}</span>
        </div>

        <p className="mt-2 text-[21px] font-semibold tracking-[-0.6px] text-[#17181d]">
          {value}
        </p>
      </div>

      <p className="mt-2.5 min-h-[17px] truncate px-1 text-[10px] text-[#858791]">
        {helper}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Confirmed: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-md bg-[#f4f5f7] p-2 text-[#777982]">
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] text-[#858791]">{label}</p>
        <div className="mt-0.5 break-words text-[12px] font-semibold text-[#25262b]">
          {children || "—"}
        </div>
      </div>
    </div>
  );
}

export default function BookingManagementPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [activeTab, setActiveTab] = useState("Fans");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [decliningBooking, setDecliningBooking] = useState(null);

  const [declineReason, setDeclineReason] = useState(
    "I'm not available then"
  );

  const [declineMessage, setDeclineMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);
  const [updatingReference, setUpdatingReference] = useState(null);
  const [todayKey, setTodayKey] = useState("");

  const loadBookings = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch("/api/bookings", {
        method: "GET",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
      });

      const result = await readApiResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load bookings.");
      }

      setBookings(result.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const now = new Date();

    setTodayKey(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(now.getDate()).padStart(2, "0")}`
    );

    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!selectedBooking && !decliningBooking) return;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedBooking(null);
        setDecliningBooking(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedBooking, decliningBooking]);

  const pendingBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Pending"),
    [bookings]
  );

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Confirmed"),
    [bookings]
  );

  const upcomingBookings = useMemo(() => {
    if (!todayKey) return [];

    return confirmedBookings
      .filter((booking) => booking.date >= todayKey)
      .sort(
        (a, b) =>
          (getBookingDateTime(a)?.getTime() || 0) -
          (getBookingDateTime(b)?.getTime() || 0)
      );
  }, [confirmedBookings, todayKey]);

  const pastBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.status === "Cancelled" ||
          (booking.status === "Confirmed" &&
            todayKey &&
            booking.date < todayKey)
      ),
    [bookings, todayKey]
  );

  const nextBooking = upcomingBookings[0] || null;

  const cancelledBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "Cancelled"),
    [bookings]
  );

  const upcomingThisWeek = useMemo(() => {
    if (!todayKey) return [];

    const today = new Date(`${todayKey}T00:00:00`);
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + 7);

    return upcomingBookings.filter((booking) => {
      const date = new Date(`${booking.date}T00:00:00`);
      return date >= today && date < weekEnd;
    });
  }, [upcomingBookings, todayKey]);

  const confirmedBookingValue = useMemo(
    () =>
      confirmedBookings.reduce(
        (total, booking) => total + Number(booking.amount || 0),
        0
      ),
    [confirmedBookings]
  );

  async function updateBooking(
    reference,
    status,
    cancellationReason = "",
    cancellationMessage = ""
  ) {
    try {
      setUpdatingReference(reference);
      setError("");
      setSuccess("");

      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference,
          status,
          cancellationReason,
          cancellationMessage,
        }),
      });

      const result = await readApiResponse(response);

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update booking.");
      }

      setSuccess(
        status === "Confirmed"
          ? "Booking accepted successfully."
          : "Booking declined successfully."
      );

      setDecliningBooking(null);
      setSelectedBooking(null);

      await loadBookings(true);
    } catch (err) {
      setError(err.message || "Unable to update booking.");
    } finally {
      setUpdatingReference(null);
    }
  }

  function openDeclineModal(booking) {
    setSelectedBooking(null);
    setDecliningBooking(booking);
    setDeclineReason("I'm not available then");
    setDeclineMessage("");
    setSendBookingLink(true);
    setError("");
  }

  function submitDecline(event) {
    event.preventDefault();

    if (!decliningBooking) return;

    updateBooking(
      decliningBooking.reference,
      "Cancelled",
      declineReason,
      declineMessage
    );
  }

  async function copyReference(reference) {
    try {
      await navigator.clipboard.writeText(reference);
      setSuccess("Booking reference copied.");
    } catch {
      setError("Unable to copy the booking reference.");
    }
  }

  async function copyBookingLink() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/book`
      );
      setSuccess("Booking link copied.");
    } catch {
      setError("Unable to copy booking link.");
    }
  }

  const displayPending = pendingBookings.slice(0, 6);

  return (
    <DashboardLayout>
      <main className="min-h-screen bg-[#ffffff] px-4 py-5 text-[#19191e] sm:px-6 lg:px-7 xl:px-8">
        <div className="mx-auto max-w-[1440px]">
          {/* Header */}
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-[22px] font-semibold tracking-[-0.55px]">
                Bookings
              </h1>

              <p className="mt-1 text-[12px] text-[#777982]">
                Manage 1:1 call requests from fans and brands, and your upcoming calls.
              </p>
            </div>

            <Link
              href="/dashboard/availability"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e5e5e7] px-3.5 text-[11px] font-semibold transition hover:bg-[#fafafa]"
            >
              <CalendarDays size={14} />
              Manage availability &amp; Pricing
            </Link>
          </header>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle size={15} />
              <span>{error}</span>

              <button className="ml-auto" onClick={() => setError("")}>
                <X size={14} />
              </button>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
              <Check size={15} />
              <span>{success}</span>

              <button className="ml-auto" onClick={() => setSuccess("")}>
                <X size={14} />
              </button>
            </div>
          )}

          {/* Dashboard statistics */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total bookings"
              value={bookings.length.toLocaleString("en-IN")}
              icon={CalendarDays}
              helper="All booking requests"
            />

            <StatCard
              label="Needs your response"
              value={pendingBookings.length.toLocaleString("en-IN")}
              icon={Clock3}
              helper="Requests waiting for your response"
            />

            <StatCard
              label="Upcoming calls"
              value={upcomingBookings.length.toLocaleString("en-IN")}
              icon={Video}
              helper="Confirmed future calls"
            />

            <StatCard
              label="Cancelled bookings"
              value={cancelledBookings.length.toLocaleString("en-IN")}
              icon={CalendarClock}
              helper="Requests declined or cancelled"
            />
          </section>

          <div className="my-6 border-t border-[#ededee]" />

          {/* Main two-column section */}
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_292px]">
            <div className="min-w-0">
              {/* Tabs and past calls */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-lg border border-[#e6e6e8] bg-[#f8f8f9] p-1">
                  {["Brands", "Fans"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-md px-5 py-2 text-[11px] font-semibold transition ${
                        activeTab === tab
                          ? "bg-[#19191e] text-white shadow-sm"
                          : "text-[#6f717a] hover:text-black"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => loadBookings(true)}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#e4e4e7] px-3 py-2 text-[11px] font-medium text-[#5f616a] hover:bg-gray-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={13}
                      className={refreshing ? "animate-spin" : ""}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                  </button>

                  <a
                    href="#past-calls"
                    className="hidden items-center gap-1 text-[10px] font-medium text-[#555761] sm:inline-flex"
                  >
                    Past calls <ChevronRight size={13} />
                  </a>
                </div>
              </div>

              {/* Needs your response */}
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#73757d]">
                      Needs your response
                    </h2>

                    <span className="rounded-full bg-[#f2f3f5] px-2 py-0.5 text-[10px] font-semibold">
                      {pendingBookings.length}
                    </span>
                  </div>

                  <p className="text-[10px] text-[#9698a0]">
                    Unanswered requests expire after 48h, or 2h before the call
                  </p>
                </div>

                {loading && bookings.length === 0 ? (
                  <div className="rounded-xl border border-[#e8e8eb] p-8 text-center text-xs text-gray-500">
                    Loading booking requests...
                  </div>
                ) : activeTab === "Brands" ? (
                  <div className="rounded-xl border border-dashed border-[#dedfe3] p-8 text-center">
                    <p className="text-sm font-semibold">
                      Brand bookings are not connected yet
                    </p>

                    <p className="mt-1 text-xs text-[#858791]">
                      Brand booking requests will appear here when enabled.
                    </p>
                  </div>
                ) : displayPending.length === 0 ? (
                  <div className="rounded-xl border border-[#e8e8eb] px-5 py-9 text-center">
                    <CalendarDays
                      size={23}
                      className="mx-auto text-[#a0a1a8]"
                    />

                    <p className="mt-3 text-[12px] font-semibold">
                      No pending requests
                    </p>

                    <p className="mt-1 text-[11px] text-[#858791]">
                      New customer booking requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {displayPending.map((booking) => {
                      const busy =
                        updatingReference === booking.reference;

                      return (
                        <article
                          key={booking._id || booking.reference}
                          className="rounded-xl border border-[#e6e6e8] bg-white px-4 py-4 transition hover:border-[#c9c9ce] sm:px-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <InitialAvatar name={booking.customer?.name} />

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[12px] font-semibold">
                                    {booking.customer?.name || "Customer"}
                                  </h3>

                                  <span className="inline-flex items-center gap-1 text-[9px] text-[#777982]">
                                    <Video size={11} />
                                    Video · {booking.duration || 30} min
                                  </span>
                                </div>

                                <p className="mt-1 break-all text-[10px] text-[#858791]">
                                  {booking.customer?.email || "Customer booking"}
                                  {" · "}First-time booking
                                </p>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className="text-[13px] font-semibold">
                                {money(booking.amount)}
                              </p>

                              <span className="mt-1 inline-flex rounded-full bg-[#fff7e8] px-2 py-1 text-[9px] font-medium text-[#a96b13]">
                                ◷ Respond soon
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#5f616a]">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays size={12} />
                              {formatDateLong(booking.date)} · {booking.time} –{" "}
                              {formatEndTime(
                                booking.time,
                                booking.duration || 30
                              )}
                            </span>
                          </div>

                          {booking.customer?.message && (
                            <p className="mt-3 line-clamp-2 text-[11px] leading-5 text-[#666872]">
                              “{booking.customer.message}”
                            </p>
                          )}

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <button
                              onClick={() => setSelectedBooking(booking)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4f5159] hover:text-black"
                            >
                              View details <ChevronRight size={13} />
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openDeclineModal(booking)}
                                disabled={busy}
                                className="h-8 rounded-lg border border-[#dedfe3] px-3 text-[11px] font-semibold hover:bg-gray-50 disabled:opacity-50"
                              >
                                Decline
                              </button>

                              <button
                                onClick={() =>
                                  updateBooking(
                                    booking.reference,
                                    "Confirmed"
                                  )
                                }
                                disabled={busy}
                                className="h-8 rounded-lg bg-[#19191e] px-4 text-[11px] font-semibold text-white hover:bg-black disabled:opacity-50"
                              >
                                {busy ? "Updating..." : "Accept"}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Upcoming bookings */}
              <section className="mt-7">
                <div className="mb-3 flex items-center gap-2">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#73757d]">
                    Upcoming
                  </h2>

                  <span className="rounded-full bg-[#f2f3f5] px-2 py-0.5 text-[10px] font-semibold">
                    {upcomingBookings.length}
                  </span>
                </div>

                {upcomingBookings.length === 0 ? (
                  <div className="rounded-xl border border-[#e8e8eb] p-7 text-center">
                    <CalendarClock
                      size={22}
                      className="mx-auto text-[#a0a1a8]"
                    />

                    <p className="mt-2 text-[11px] text-[#777982]">
                      No upcoming confirmed calls.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-[#e6e6e8]">
                    {upcomingBookings.map((booking, index) => (
                      <div
                        key={booking._id || booking.reference}
                        className={`flex flex-wrap items-center gap-3 px-3 py-3.5 sm:px-4 ${
                          index !== upcomingBookings.length - 1
                            ? "border-b border-[#e9e9eb]"
                            : ""
                        }`}
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${
                            index === 0
                              ? "bg-[#19191e] text-white"
                              : "bg-[#f3f4f6]"
                          }`}
                        >
                          <span
                            className={`text-[8px] font-semibold uppercase ${
                              index === 0
                                ? "text-[#dedee3]"
                                : "text-[#8b8d95]"
                            }`}
                          >
                            {getDateObject(booking.date)?.toLocaleDateString(
                              "en-US",
                              {
                                weekday: "short",
                                timeZone: "Asia/Kolkata",
                              }
                            )}
                          </span>

                          <span className="text-lg font-semibold leading-5">
                            {getDateObject(booking.date)?.toLocaleDateString(
                              "en-US",
                              {
                                day: "numeric",
                                timeZone: "Asia/Kolkata",
                              }
                            )}
                          </span>
                        </div>

                        <InitialAvatar
                          name={booking.customer?.name}
                          size="small"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold">
                            {booking.customer?.name || "Customer"}
                          </p>

                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[10px] text-[#777982]">
                            <Video size={11} />
                            {booking.time}
                            <span>·</span>
                            {booking.duration || 30} min
                            <span>·</span>
                            {money(booking.amount)}
                          </p>
                        </div>

                        {index === 0 && (
                          <span className="rounded-full bg-[#eaf8f0] px-2.5 py-1 text-[9px] font-medium text-[#258451]">
                            Starts soon
                          </span>
                        )}

                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="inline-flex h-8 items-center rounded-lg border border-[#dedfe3] px-3 text-[10px] font-semibold hover:bg-gray-50"
                        >
                          Details
                        </button>

                        <button
                          onClick={() =>
                            copyReference(booking.reference)
                          }
                          title="Copy booking reference"
                          className="rounded-lg p-2 text-[#777982] hover:bg-gray-100"
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Past calls */}
              <section className="mt-7" id="past-calls">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[10px] font-bold uppercase tracking-[0.5px] text-[#73757d]">
                    Past calls
                  </h2>

                  <span className="text-[10px] text-[#858791]">
                    {pastBookings.length} records
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#e6e6e8]">
                  {pastBookings.length === 0 ? (
                    <p className="p-5 text-center text-xs text-[#858791]">
                      No past calls yet.
                    </p>
                  ) : (
                    pastBookings.slice(0, 5).map((booking, index) => (
                      <div
                        key={booking._id || booking.reference}
                        className={`flex flex-wrap items-center gap-3 p-3.5 ${
                          index !== Math.min(pastBookings.length, 5) - 1
                            ? "border-b border-[#ededee]"
                            : ""
                        }`}
                      >
                        <InitialAvatar name={booking.customer?.name} />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold">
                            {booking.customer?.name || "Customer"}
                          </p>

                          <p className="mt-1 text-[10px] text-[#858791]">
                            {formatDate(booking.date)} · {booking.time}
                          </p>
                        </div>

                        <StatusBadge status={booking.status} />

                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="rounded-lg border border-[#dedfe3] px-3 py-2 text-[10px] font-semibold hover:bg-gray-50"
                        >
                          Details
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Right sidebar */}
            <aside className="space-y-3">
              {/* Quick overview */}
              <div className="grid grid-cols-2 gap-3">
                <section className="rounded-xl border border-[#e6e6e8] bg-white p-3.5">
                  <div className="flex items-center gap-2 text-[#777982]">
                    <span className="rounded-md bg-[#f4f2f8] p-1.5">
                      <Clock3 size={13} />
                    </span>

                    <span className="text-[10px] font-medium">
                      Needs your response
                    </span>
                  </div>

                  <p className="mt-3 text-[25px] font-semibold tracking-tight">
                    {String(pendingBookings.length).padStart(2, "0")}
                  </p>

                  <p className="mt-1 text-[9px] text-[#858791]">
                    Pending requests
                  </p>
                </section>

                <section className="rounded-xl border border-[#e6e6e8] bg-white p-3.5">
                  <div className="flex items-center gap-2 text-[#777982]">
                    <span className="rounded-md bg-[#f4f2f8] p-1.5">
                      <CalendarDays size={13} />
                    </span>

                    <span className="text-[10px] font-medium">
                      Upcoming this week
                    </span>
                  </div>

                  <p className="mt-3 text-[25px] font-semibold tracking-tight">
                    {String(upcomingThisWeek.length).padStart(2, "0")}
                  </p>

                  <p className="mt-1 text-[9px] text-[#858791]">
                    Confirmed calls
                  </p>
                </section>
              </div>

              {/* Confirmed booking value */}
              <section className="rounded-xl border border-[#e6e6e8] bg-white p-4">
                <div className="flex items-center gap-2 text-[#777982]">
                  <span className="rounded-md bg-[#f4f2f8] p-1.5">
                    <IndianRupee size={14} />
                  </span>

                  <p className="text-[10px] font-medium">
                    Confirmed booking value
                  </p>
                </div>

                <p className="mt-3 text-[24px] font-semibold tracking-tight">
                  {money(confirmedBookingValue)}
                </p>

                <p className="mt-1 text-[9px] text-[#858791]">
                  Value of confirmed bookings, not verified payouts
                </p>
              </section>

              {/* Next call */}
              <section className="rounded-xl bg-[#19191e] p-4 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#303037] px-2.5 py-1 text-[9px] text-[#dedee3]">
                    Next call
                  </span>

                  <span className="text-[10px] text-[#b6b6bd]">
                    {nextBooking
                      ? formatDate(nextBooking.date)
                      : "No upcoming call"}
                  </span>
                </div>

                {nextBooking ? (
                  <>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#34343c] text-sm font-semibold">
                        {(nextBooking.customer?.name || "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold">
                          {nextBooking.customer?.name || "Customer"}
                        </p>

                        <p className="mt-1 text-[10px] text-[#b6b6bd]">
                          {formatDate(nextBooking.date)} · {nextBooking.time} ·
                          Video · {nextBooking.duration || 30} min
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedBooking(nextBooking)}
                      className="mt-4 flex h-9 w-full items-center justify-center rounded-lg bg-white text-[11px] font-semibold text-[#19191e] hover:bg-gray-100"
                    >
                      Join call
                    </button>

                    <p className="mt-3 text-[9px] leading-4 text-[#a8a8b0]">
                      Check your camera and mic before your customer joins.
                    </p>
                  </>
                ) : (
                  <div className="py-7 text-center">
                    <CalendarClock
                      size={25}
                      className="mx-auto text-[#9a9aa2]"
                    />

                    <p className="mt-3 text-[11px] font-medium">
                      No upcoming calls
                    </p>

                    <p className="mt-1 text-[9px] text-[#a8a8b0]">
                      Confirmed bookings will appear here.
                    </p>
                  </div>
                )}
              </section>

              {/* AI activity */}
              <section className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e6e8] bg-white p-4">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="rounded-md bg-[#f4f2f8] p-2 text-[#777087]">
                    <Sparkles size={15} />
                  </span>

                  <p className="text-[10px] leading-4">
                    Your AI agent spoke with 2 brands — Zomato and Lenskart
                  </p>
                </div>

                <button className="shrink-0 text-[10px] font-semibold">
                  View all <ChevronRight size={11} className="inline" />
                </button>
              </section>

              {/* Booking link */}
              <section className="rounded-xl border border-[#e6e6e8] bg-white p-4">
                <p className="text-[11px] font-semibold">
                  Your booking link
                </p>

                <p className="mt-1 text-[10px] leading-4 text-[#858791]">
                  One link for everyone — bio, stories, emails, media kit.
                  Fans and brands book from the same hours and tell you who
                  they are when booking.
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-[#f5f5f6] px-3 py-2">
                  <span className="truncate text-[10px] text-[#555761]">
                    creator.link/aanya
                  </span>

                  <button
                    onClick={copyBookingLink}
                    className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold"
                  >
                    <Copy size={12} /> Copy
                  </button>
                </div>

                <Link
                  href="/book"
                  target="_blank"
                  className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium text-[#5f616a] hover:text-black"
                >
                  Preview booking page <ExternalLink size={11} />
                </Link>
              </section>
            </aside>
          </div>
        </div>

        {/* Booking details drawer */}
        {selectedBooking && (
          <div
            className="fixed inset-0 z-[150] flex justify-end bg-black/30"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedBooking(null);
              }
            }}
          >
            <aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-drawer-title"
              className="flex h-full w-full max-w-[430px] flex-col bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-[#ededee] p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <InitialAvatar name={selectedBooking.customer?.name} />

                  <div className="min-w-0">
                    <h2
                      id="booking-drawer-title"
                      className="truncate text-[15px] font-semibold"
                    >
                      {selectedBooking.customer?.name || "Customer"}
                    </h2>

                    <p className="mt-0.5 break-all text-[10px] text-[#858791]">
                      {selectedBooking.customer?.email}
                    </p>

                    <div className="mt-1">
                      <StatusBadge status={selectedBooking.status} />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-lg p-2 text-[#777982] hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-5">
                <section className="space-y-4">
                  <DetailRow icon={Video} label="Call">
                    Video call · {selectedBooking.duration || 30} min
                  </DetailRow>

                  <DetailRow icon={CalendarDays} label="When">
                    {formatDateLong(selectedBooking.date)}
                  </DetailRow>

                  <DetailRow icon={Clock3} label="Time">
                    {selectedBooking.time} IST
                  </DetailRow>

                  <DetailRow icon={IndianRupee} label="Payment">
                    {money(selectedBooking.amount)}
                  </DetailRow>

                  <DetailRow icon={Hash} label="Booking reference">
                    <span className="break-all">
                      {selectedBooking.reference}
                    </span>
                  </DetailRow>

                  <DetailRow icon={Mail} label="Customer email">
                    {selectedBooking.customer?.email}
                  </DetailRow>
                </section>

                <section className="rounded-xl bg-[#f5f6f8] p-4">
                  <p className="text-[10px] font-semibold text-[#777982]">
                    MESSAGE FROM CUSTOMER
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-[12px] leading-5 text-[#454750]">
                    {selectedBooking.customer?.message ||
                      "No message was provided."}
                  </p>
                </section>

                <section className="space-y-3 border-t border-[#ededee] pt-4">
                  <p className="text-[11px] font-semibold">
                    Booking activity
                  </p>

                  <div className="flex justify-between gap-3 text-[10px]">
                    <span className="text-[#858791]">Requested</span>

                    <span>
                      {selectedBooking.createdAt
                        ? new Date(selectedBooking.createdAt).toLocaleString(
                            "en-IN"
                          )
                        : "—"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-[10px]">
                    <span className="text-[#858791]">Last updated</span>

                    <span>
                      {selectedBooking.updatedAt
                        ? new Date(selectedBooking.updatedAt).toLocaleString(
                            "en-IN"
                          )
                        : "—"}
                    </span>
                  </div>
                </section>
              </div>

              <div className="border-t border-[#ededee] p-4">
                {selectedBooking.status === "Pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openDeclineModal(selectedBooking)}
                      className="flex-1 rounded-lg border border-red-200 py-2.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      Decline
                    </button>

                    <button
                      onClick={() =>
                        updateBooking(
                          selectedBooking.reference,
                          "Confirmed"
                        )
                      }
                      disabled={
                        updatingReference === selectedBooking.reference
                      }
                      className="flex-1 rounded-lg bg-[#19191e] py-2.5 text-[11px] font-semibold text-white hover:bg-black"
                    >
                      Accept
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedBooking(null)}
                    className="w-full rounded-lg border border-[#dedfe3] py-2.5 text-[11px] font-semibold"
                  >
                    Close
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* Decline modal */}
        {decliningBooking && (
          <div
            className="fixed inset-0 z-[170] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDecliningBooking(null);
              }
            }}
          >
            <form
              onSubmit={submitDecline}
              role="dialog"
              aria-modal="true"
              aria-labelledby="decline-title"
              className="w-full max-w-[490px] rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2
                    id="decline-title"
                    className="text-[16px] font-semibold"
                  >
                    Decline {decliningBooking.customer?.name || "customer"}'s
                    request?
                  </h2>

                  <p className="mt-1 text-[11px] text-[#858791]">
                    {formatDate(decliningBooking.date)} ·{" "}
                    {decliningBooking.time} ·{" "}
                    {decliningBooking.duration || 30} min ·{" "}
                    {money(decliningBooking.amount)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDecliningBooking(null)}
                  className="rounded-md p-1 text-[#858791] hover:bg-gray-100"
                >
                  <X size={17} />
                </button>
              </div>

              <p className="mt-5 text-[11px] font-semibold">Reason</p>

              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  "I'm not available then",
                  "Not something I offer",
                  "Fully booked this week",
                  "Other",
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setDeclineReason(reason)}
                    className={`rounded-full border px-3 py-2 text-[10px] font-medium transition ${
                      declineReason === reason
                        ? "border-[#19191e] bg-[#19191e] text-white"
                        : "border-[#dedfe3] text-[#4c4e56] hover:bg-gray-50"
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="decline-message"
                  className="text-[11px] font-semibold"
                >
                  Message for {decliningBooking.customer?.name || "customer"}{" "}
                  (optional)
                </label>

                <p className="mt-1 text-[10px] text-[#858791]">
                  Add a short note explaining your decision.
                </p>

                <textarea
                  id="decline-message"
                  value={declineMessage}
                  onChange={(event) =>
                    setDeclineMessage(event.target.value)
                  }
                  maxLength={300}
                  rows={3}
                  placeholder="e.g. Sorry, I’m travelling that day — would love to chat another time!"
                  className="mt-2 w-full resize-none rounded-lg border border-[#dedfe3] p-3 text-[11px] outline-none focus:border-[#888]"
                />

                <p className="mt-1 text-right text-[9px] text-[#999aa1]">
                  {declineMessage.length}/300
                </p>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={sendBookingLink}
                  onChange={(event) =>
                    setSendBookingLink(event.target.checked)
                  }
                  className="mt-0.5 accent-[#19191e]"
                />

                <span>
                  <span className="block text-[11px] font-medium">
                    Send my booking link to this customer
                  </span>

                  <span className="mt-0.5 block text-[10px] text-[#858791]">
                    They can see your open times for the next 30 days.
                  </span>
                </span>
              </label>

              <div className="mt-5 rounded-lg bg-[#f5f6f8] px-3 py-2 text-[10px] text-[#666872]">
                {decliningBooking.customer?.name || "The customer"} will be
                notified that this request was declined. Payment handling is
                not connected yet.
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-[#ededee] pt-4">
                <button
                  type="button"
                  onClick={() => setDecliningBooking(null)}
                  className="rounded-lg border border-[#dedfe3] px-4 py-2.5 text-[11px] font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    updatingReference === decliningBooking.reference
                  }
                  className="rounded-lg bg-[#d94c4c] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#c83e3e] disabled:opacity-50"
                >
                  {updatingReference === decliningBooking.reference
                    ? "Declining..."
                    : "Decline request"}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}
