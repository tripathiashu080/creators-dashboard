
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Mail,
  User,
  CalendarDays,
  Clock3,
  ArrowLeft,
  MessageCircle,
  Inbox,
  RefreshCw,
  Send,
} from "lucide-react";

const FILTERS = ["All", "Pending", "Confirmed", "Cancelled"];
const POLLING_INTERVAL = 5000;

function formatDate(date) {
  if (!date) return "—";

  return new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatDateTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Confirmed: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

export default function MessagesPage() {
  const [bookings, setBookings] = useState([]);
  const [selectedReference, setSelectedReference] = useState(null);

  const [conversationMessages, setConversationMessages] = useState([]);
  const [draft, setDraft] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [conversationError, setConversationError] = useState("");
  const [sendError, setSendError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  // Prevent polling from overwriting a conversation while sending.
  const sendingRef = useRef(false);

  // Load bookings
  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/bookings", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load enquiries.");
      }

      setBookings(result.bookings || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Load conversation and automatically check for new messages.
  useEffect(() => {
    if (!selectedReference) {
      setConversationMessages([]);
      setConversationError("");
      setLastUpdated(null);
      return;
    }

    let active = true;
    let firstLoad = true;
    let inFlight = false;

    const controller = new AbortController();

    const loadConversation = async () => {
      // Avoid overlapping requests or interfering with message sending.
      if (!active || inFlight || sendingRef.current) return;

      inFlight = true;

      try {
        if (firstLoad) {
          setLoadingConversation(true);
          setConversationError("");
        }

        const response = await fetch(
          `/api/messages?reference=${encodeURIComponent(selectedReference)}`,
          {
            cache: "no-store",
            headers: {
              "Cache-Control": "no-cache",
            },
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load conversation.");
        }

        if (active) {
          setConversationMessages(result.conversation?.messages || []);
          setConversationError("");
          setLastUpdated(new Date());
        }
      } catch (err) {
        if (active && err.name !== "AbortError" && firstLoad) {
          setConversationError(
            err.message || "Unable to load conversation."
          );
        }
      } finally {
        inFlight = false;

        if (active && firstLoad) {
          setLoadingConversation(false);
          firstLoad = false;
        }
      }
    };

    // First request immediately.
    loadConversation();

    // Then check for new messages every five seconds.
    const interval = setInterval(
      loadConversation,
      POLLING_INTERVAL
    );

    return () => {
      active = false;
      clearInterval(interval);
      controller.abort();
    };
  }, [selectedReference]);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings
      .filter((booking) => {
        const matchesFilter =
          activeFilter === "All" || booking.status === activeFilter;

        const matchesSearch =
          !query ||
          booking.customer?.name?.toLowerCase().includes(query) ||
          booking.customer?.email?.toLowerCase().includes(query) ||
          booking.reference?.toLowerCase().includes(query) ||
          booking.customer?.message?.toLowerCase().includes(query);

        return matchesFilter && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
  }, [bookings, activeFilter, search]);

  const selectedBooking = useMemo(
    () =>
      bookings.find(
        (booking) => booking.reference === selectedReference
      ) || null,
    [bookings, selectedReference]
  );

  // Send creator reply
  const handleSendMessage = async (event) => {
    event.preventDefault();

    const text = draft.trim();

    if (!text || !selectedReference || sending) return;

    try {
      setSending(true);
      sendingRef.current = true;
      setSendError("");

      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reference: selectedReference,
          text,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send message.");
      }

      if (result.savedMessage) {
        setConversationMessages((current) => [
          ...current,
          result.savedMessage,
        ]);
      } else {
        const refreshResponse = await fetch(
          `/api/messages?reference=${encodeURIComponent(selectedReference)}`,
          { cache: "no-store" }
        );

        const refreshResult = await refreshResponse.json();

        if (refreshResponse.ok && refreshResult.success) {
          setConversationMessages(
            refreshResult.conversation?.messages || []
          );
        }
      }

      setDraft("");
      setLastUpdated(new Date());
    } catch (err) {
      setSendError(err.message || "Unable to send message.");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const messageCount = bookings.filter((booking) =>
    booking.customer?.message?.trim()
  ).length;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 text-gray-900 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm text-gray-500">
              Creator Dashboard / Messages
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Messages
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View customer enquiries and respond to booking requests.
            </p>
          </div>

          <button
            onClick={loadMessages}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary cards */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-gray-100 p-2.5">
                <Inbox size={19} />
              </div>

              <div>
                <p className="text-xs text-gray-500 sm:text-sm">
                  Total bookings
                </p>
                <p className="text-2xl font-bold">{bookings.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                <MessageCircle size={19} />
              </div>

              <div>
                <p className="text-xs text-gray-500 sm:text-sm">
                  Customer messages
                </p>
                <p className="text-2xl font-bold">{messageCount}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Inbox */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {/* Search and filters */}
          <div className="space-y-4 border-b border-gray-200 p-4 sm:p-5">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, reference or message..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    activeFilter === filter
                      ? "bg-black text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Inbox content */}
          <div className="grid min-h-[580px] md:grid-cols-[340px_minmax(0,1fr)]">
            {/* Conversation list */}
            <div
              className={`border-gray-200 md:border-r ${
                selectedBooking ? "hidden md:block" : "block"
              }`}
            >
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="text-sm font-semibold">
                  Customer enquiries
                  <span className="ml-2 text-gray-400">
                    ({filteredBookings.length})
                  </span>
                </p>
              </div>

              {loading && bookings.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">
                  Loading messages...
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <MessageCircle
                    size={30}
                    className="mx-auto mb-3 text-gray-300"
                  />
                  <p className="font-semibold">No enquiries found</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Customer booking requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredBookings.map((booking) => {
                    const isSelected =
                      selectedReference === booking.reference;

                    return (
                      <button
                        key={booking._id || booking.reference}
                        onClick={() =>
                          setSelectedReference(booking.reference)
                        }
                        className={`w-full p-4 text-left transition hover:bg-gray-50 ${
                          isSelected
                            ? "bg-gray-50 md:border-l-2 md:border-l-black"
                            : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700">
                            {booking.customer?.name
                              ?.charAt(0)
                              ?.toUpperCase() || "C"}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-sm font-semibold">
                                {booking.customer?.name || "Unknown customer"}
                              </p>

                              <span className="shrink-0 text-[11px] text-gray-400">
                                {booking.createdAt
                                  ? new Date(
                                      booking.createdAt
                                    ).toLocaleDateString("en-IN", {
                                      day: "2-digit",
                                      month: "short",
                                    })
                                  : ""}
                              </span>
                            </div>

                            <p className="mt-1 truncate text-xs text-gray-500">
                              {booking.customer?.email || "No email"}
                            </p>

                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-600">
                              {booking.customer?.message?.trim() ||
                                "No message provided. Customer submitted a booking request."}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <StatusBadge status={booking.status} />

                              <span className="max-w-[130px] truncate text-[10px] text-gray-400">
                                {booking.reference}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message detail */}
            <div
              className={`min-w-0 ${
                selectedBooking ? "block" : "hidden md:flex"
              }`}
            >
              {selectedBooking ? (
                <div className="flex min-h-[580px] w-full flex-col">
                  {/* Conversation header */}
                  <div className="flex items-center gap-3 border-b border-gray-100 p-4 sm:p-5">
                    <button
                      onClick={() => setSelectedReference(null)}
                      className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
                      aria-label="Back to enquiries"
                    >
                      <ArrowLeft size={19} />
                    </button>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 font-bold">
                      {selectedBooking.customer?.name
                        ?.charAt(0)
                        ?.toUpperCase() || "C"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-sm font-bold">
                        {selectedBooking.customer?.name || "Unknown customer"}
                      </h2>
                      <p className="truncate text-xs text-gray-500">
                        {selectedBooking.customer?.email || "No email"}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
                        <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
                        Auto-updating every 5 seconds
                      </p>
                    </div>

                    <StatusBadge status={selectedBooking.status} />
                  </div>

                  {/* Conversation messages and booking details */}
                  <div className="flex-1 space-y-6 p-4 sm:p-6">
                    <div className="text-center">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] text-gray-500">
                        Booking request ·{" "}
                        {formatDateTime(selectedBooking.createdAt)}
                      </span>
                    </div>

                    {loadingConversation ? (
                      <div className="py-10 text-center text-sm text-gray-500">
                        Loading conversation...
                      </div>
                    ) : conversationError ? (
                      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {conversationError}
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {conversationMessages.map((message, index) => {
                          const isCreator = message.sender === "creator";

                          return (
                            <div
                              key={message._id || index}
                              className={`flex items-start gap-3 ${
                                isCreator ? "justify-end" : ""
                              }`}
                            >
                              {!isCreator && (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold">
                                  {selectedBooking.customer?.name
                                    ?.charAt(0)
                                    ?.toUpperCase() || "C"}
                                </div>
                              )}

                              <div
                                className={`min-w-0 max-w-[85%] sm:max-w-[75%] ${
                                  isCreator ? "items-end" : ""
                                }`}
                              >
                                <p
                                  className={`mb-2 text-xs font-semibold ${
                                    isCreator
                                      ? "text-right text-blue-700"
                                      : "text-gray-500"
                                  }`}
                                >
                                  {isCreator
                                    ? "You"
                                    : selectedBooking.customer?.name ||
                                      "Customer"}
                                </p>

                                <div
                                  className={`rounded-2xl p-4 ${
                                    isCreator
                                      ? "rounded-tr-sm bg-black text-white"
                                      : "rounded-tl-sm border border-gray-200 bg-gray-50 text-gray-800"
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                    {message.text}
                                  </p>
                                </div>

                                <p
                                  className={`mt-1 text-[10px] text-gray-400 ${
                                    isCreator ? "text-right" : ""
                                  }`}
                                >
                                  {formatDateTime(message.createdAt)}
                                </p>
                              </div>

                              {isCreator && (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
                                  A
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {conversationMessages.length === 0 && (
                          <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
                            <MessageCircle
                              size={25}
                              className="mx-auto mb-2 text-gray-300"
                            />
                            <p className="text-sm font-medium text-gray-600">
                              No messages yet
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              Start the conversation by sending a reply.
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Last updated */}
                    {lastUpdated && (
                      <p className="text-center text-[10px] text-gray-400">
                        Last checked:{" "}
                        {lastUpdated.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </p>
                    )}

                    {/* Booking card */}
                    <div className="ml-0 rounded-xl border border-gray-200 bg-white p-4 sm:ml-11">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-bold">
                          Booking details
                        </h3>
                        <StatusBadge status={selectedBooking.status} />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-2">
                          <CalendarDays
                            size={16}
                            className="mt-0.5 text-gray-400"
                          />
                          <div>
                            <p className="text-xs text-gray-500">Date</p>
                            <p className="text-sm font-medium">
                              {formatDate(selectedBooking.date)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Clock3
                            size={16}
                            className="mt-0.5 text-gray-400"
                          />
                          <div>
                            <p className="text-xs text-gray-500">Time</p>
                            <p className="text-sm font-medium">
                              {selectedBooking.time}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <User
                            size={16}
                            className="mt-0.5 text-gray-400"
                          />
                          <div>
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="text-sm font-medium">
                              {selectedBooking.duration || 30} minutes
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <Mail
                            size={16}
                            className="mt-0.5 text-gray-400"
                          />
                          <div>
                            <p className="text-xs text-gray-500">Amount</p>
                            <p className="text-sm font-medium">
                              ₹{selectedBooking.amount}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-gray-100 pt-3">
                        <p className="text-xs text-gray-500">
                          Booking reference
                        </p>
                        <p className="mt-1 break-all text-xs font-semibold">
                          {selectedBooking.reference}
                        </p>
                      </div>
                    </div>

                    <div className="ml-0 text-xs text-gray-400 sm:ml-11">
                      Customer enquiry received on{" "}
                      {formatDateTime(selectedBooking.createdAt)}
                    </div>
                  </div>

                  {/* In-dashboard reply box */}
                  <div className="border-t border-gray-200 bg-white p-4 sm:p-5">
                    <div className="mb-3">
                      <p className="text-sm font-semibold">
                        Reply to customer
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Send a message directly in this conversation.
                      </p>
                    </div>

                    {sendError && (
                      <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        {sendError}
                      </div>
                    )}

                    <form onSubmit={handleSendMessage}>
                      <textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Write your message..."
                        rows={3}
                        maxLength={5000}
                        disabled={sending || loadingConversation}
                        className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:bg-white disabled:opacity-60"
                      />

                      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-gray-400">
                          {draft.length}/5000 characters
                        </p>

                        <button
                          type="submit"
                          disabled={
                            !draft.trim() ||
                            sending ||
                            loadingConversation
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300 sm:w-auto"
                        >
                          <Send size={16} />
                          {sending ? "Sending..." : "Send message"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="hidden flex-1 flex-col items-center justify-center p-8 text-center md:flex">
                  <div className="mb-4 rounded-2xl bg-gray-100 p-5">
                    <MessageCircle size={30} className="text-gray-400" />
                  </div>

                  <h3 className="font-semibold">Select an enquiry</h3>
                  <p className="mt-2 max-w-xs text-sm text-gray-500">
                    Choose a customer from the inbox to view their messages
                    and booking details.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <p className="mt-4 text-xs text-gray-400">
          Messages are stored in your Creators.app conversation history.
        </p>
      </div>
    </main>
  );
}
