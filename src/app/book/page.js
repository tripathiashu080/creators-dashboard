
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Globe,
  CheckCircle2,
  Video,
} from "lucide-react";

const creator = {
  name: "Aanya Sharma",
  image: "https://i.pravatar.cc/160?img=47",
  role: "Content Creator & Influencer",
  description:
    "Let's connect! Book a one-on-one session to discuss collaborations, content strategy and creative ideas.",
  sessionTitle: "1:1 Consultation",
  duration: 30,
  price: 999,
  currency: "₹",
};

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function dateKey(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

function toMinutes(time) {
  const [clock, period] = time.split(" ");
  let [hours, minutes] = clock.split(":").map(Number);

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function formatTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function parseRule(value, fallback) {
  const match = /^(\d+)\s*(min|hour|hours|day|days)/i.exec(
    value || ""
  );

  if (!match) return fallback;

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  if (unit.startsWith("hour")) return amount * 60;
  if (unit.startsWith("day")) return amount * 1440;

  return amount;
}

function parseMaxDays(value) {
  const match = /^(\d+)\s*days?\s*ahead/i.exec(value || "");
  return match ? Number(match[1]) : 30;
}

function getKolkataDateTime(date, minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mins = String(minutes % 60).padStart(2, "0");

  return new Date(`${date}T${hours}:${mins}:00+05:30`);
}

export default function BookingPage() {
  const [availability, setAvailability] = useState(null);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [bookedSlots, setBookedSlots] = useState([]);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [booking, setBooking] = useState(null);

  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------
  // LOAD AVAILABILITY FROM MONGODB
  // --------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadAvailability() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/availability", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load availability."
          );
        }

        if (!cancelled) {
          setAvailability(result.availability);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAvailability();

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------
  // GENERATE CALENDAR DATES
  // --------------------------------

  const dates = useMemo(() => {
    if (!availability) return [];

    const maxDays = parseMaxDays(
      availability.bookingRules?.bookUpTo
    );

    const today = new Date();
    const start = new Date(
      `${dateKey(today)}T12:00:00+05:30`
    );

    return Array.from({ length: maxDays + 1 }, (_, index) => {
      const date = new Date(start);

      date.setDate(date.getDate() + index);

      return dateKey(date);
    });
  }, [availability]);

  // --------------------------------
  // CHECK DATE AVAILABILITY
  // --------------------------------

  const isDateAvailable = (date) => {
    if (!availability) return false;

    const dateObject = new Date(`${date}T12:00:00+05:30`);
    const dayName = DAY_NAMES[dateObject.getUTCDay()];

    const day = availability.days.find(
      (item) => item.name === dayName
    );

    if (!day?.enabled || !day.slots?.length) return false;

    if (availability.unavailableDates.includes(date)) {
      return false;
    }

    const noticeMinutes = parseRule(
      availability.bookingRules?.noticeBeforeBooking,
      1440
    );

    const maxDays = parseMaxDays(
      availability.bookingRules?.bookUpTo
    );

    const earliest = Date.now() + noticeMinutes * 60000;
    const latest = Date.now() + maxDays * 86400000;

    const hasFutureSlot = day.slots.some((slot) => {
      const start = toMinutes(slot.start);

      if (Number.isNaN(start)) return false;

      const slotDate = getKolkataDateTime(date, start);

      return (
        slotDate.getTime() >= earliest &&
        slotDate.getTime() <= latest
      );
    });

    return hasFutureSlot;
  };

  // --------------------------------
  // FETCH BOOKED SLOTS
  // --------------------------------

  useEffect(() => {
    if (!selectedDate) return;

    let cancelled = false;

    async function loadBookedSlots() {
      try {
        setSlotsLoading(true);
        setBookedSlots([]);
        setSelectedTime("");
        setError("");

        const response = await fetch(
          `/api/bookings?date=${selectedDate}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load booked slots."
          );
        }

        if (!cancelled) {
          setBookedSlots(result.bookedSlots || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setSlotsLoading(false);
      }
    }

    loadBookedSlots();

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  // --------------------------------
  // GENERATE AVAILABLE TIME SLOTS
  // --------------------------------

  const availableSlots = useMemo(() => {
    if (!availability || !selectedDate) return [];

    const dateObject = new Date(
      `${selectedDate}T12:00:00+05:30`
    );

    const dayName = DAY_NAMES[dateObject.getUTCDay()];

    const day = availability.days.find(
      (item) => item.name === dayName
    );

    if (!day?.enabled || !day.slots?.length) return [];

    const breakMinutes = parseRule(
      availability.bookingRules?.breakBetweenCalls,
      15
    );

    const noticeMinutes = parseRule(
      availability.bookingRules?.noticeBeforeBooking,
      1440
    );

    const earliest = Date.now() + noticeMinutes * 60000;

    const slots = [];

    day.slots.forEach((schedule) => {
      const start = toMinutes(schedule.start);
      const end = toMinutes(schedule.end);

      if (
        start === null ||
        end === null ||
        end <= start
      ) return;

      for (
        let time = start;
        time + creator.duration <= end;
        time += creator.duration + breakMinutes
      ) {
        const formatted = formatTime(time);

        const slotDate = getKolkataDateTime(
          selectedDate,
          time
        );

        if (slotDate.getTime() < earliest) continue;

        if (bookedSlots.includes(formatted)) continue;

        slots.push(formatted);
      }
    });

    return [...new Set(slots)];
  }, [availability, selectedDate, bookedSlots]);

  // --------------------------------
  // SUBMIT BOOKING TO MONGODB
  // --------------------------------

  const handleBooking = async (event) => {
    event.preventDefault();

    if (!selectedDate || !selectedTime) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: selectedDate,
          time: selectedTime,
          customer,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to create booking."
        );
      }

      setBooking(result.booking);

      // Refresh booked slots after successful booking.
      const refreshResponse = await fetch(
        `/api/bookings?date=${selectedDate}`,
        { cache: "no-store" }
      );

      const refreshed = await refreshResponse.json();

      if (refreshResponse.ok && refreshed.success) {
        setBookedSlots(refreshed.bookedSlots || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------
  // LOADING
  // --------------------------------

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading booking availability...
      </div>
    );
  }

  if (error && !availability) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-5">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-black px-5 py-3 text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  // --------------------------------
  // CONFIRMATION
  // --------------------------------

  if (booking) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
        <div className="w-full max-w-lg rounded-2xl bg-white border p-8 text-center shadow-sm">

          <CheckCircle2
            size={60}
            className="mx-auto text-green-500 mb-5"
          />

          <h1 className="text-2xl font-bold">
            Booking request received!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your booking has been saved successfully.
          </p>

          <div className="mt-7 rounded-xl bg-gray-50 p-5 text-left space-y-4">

            <div>
              <p className="text-xs text-gray-500">
                Booking reference
              </p>
              <p className="font-semibold">
                {booking.reference || booking.id}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Creator</p>
              <p className="font-medium">{creator.name}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Date and time
              </p>
              <p className="font-medium">
                {formatDate(booking.date)}
              </p>
              <p className="font-medium">{booking.time}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Amount</p>
              <p className="font-semibold">
                {creator.currency}{booking.amount}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="font-medium">{booking.status}</p>
            </div>

          </div>
        </div>
      </main>
    );
  }

  // --------------------------------
  // BOOKING PAGE
  // --------------------------------

  return (
    <main className="min-h-screen bg-[#f8f8f8] px-4 py-10">

      <div className="mx-auto max-w-5xl">

        {/* CREATOR PROFILE */}

        <section className="mb-8 rounded-2xl border bg-white p-6">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

            <img
              src={creator.image}
              alt={creator.name}
              className="h-20 w-20 rounded-full object-cover"
            />

            <div>
              <p className="text-sm text-gray-500">
                BOOK A SESSION WITH
              </p>

              <h1 className="mt-1 text-2xl font-bold">
                {creator.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {creator.role}
              </p>

              <p className="mt-3 max-w-xl text-sm text-gray-600">
                {creator.description}
              </p>
            </div>

          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">

          {/* BOOKING SECTION */}

          <section className="rounded-2xl border bg-white p-6">

            <h2 className="text-xl font-semibold">
              Book your session
            </h2>

            <div className="mt-6 flex items-start gap-3 border-b pb-5">

              <Video className="mt-1 text-gray-500" size={19} />

              <div>
                <h3 className="font-medium">
                  {creator.sessionTitle}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {creator.duration} minutes · Online meeting
                </p>
              </div>

            </div>

            {/* DATE SELECTOR */}

            <div className="mt-7">

              <div className="mb-4 flex items-center gap-2">
                <CalendarDays size={19} />
                <h3 className="font-semibold">Select a date</h3>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">

                {dates.map((date) => {
                  const available = isDateAvailable(date);
                  const active = selectedDate === date;

                  const dateObject = new Date(
                    `${date}T12:00:00`
                  );

                  return (
                    <button
                      key={date}
                      disabled={!available}
                      onClick={() => setSelectedDate(date)}
                      className={`rounded-xl border p-3 text-center transition ${
                        active
                          ? "border-black bg-black text-white"
                          : available
                            ? "hover:border-black"
                            : "cursor-not-allowed bg-gray-50 text-gray-300"
                      }`}
                    >

                      <span className="block text-xs">
                        {dateObject.toLocaleDateString("en-IN", {
                          weekday: "short",
                        })}
                      </span>

                      <span className="my-1 block text-xl font-semibold">
                        {dateObject.getDate()}
                      </span>

                      <span className="block text-xs">
                        {dateObject.toLocaleDateString("en-IN", {
                          month: "short",
                        })}
                      </span>

                    </button>
                  );
                })}

              </div>
            </div>

            {/* TIME SELECTOR */}

            <div className="mt-8">

              <div className="mb-4 flex items-center gap-2">
                <Clock3 size={19} />
                <h3 className="font-semibold">Select a time</h3>
              </div>

              {slotsLoading ? (
                <p className="text-sm text-gray-500">
                  Loading available slots...
                </p>
              ) : !selectedDate ? (
                <p className="text-sm text-gray-500">
                  Please select a date first.
                </p>
              ) : availableSlots.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                  No available slots for this date.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {availableSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`rounded-lg border px-3 py-3 text-sm font-medium ${
                        selectedTime === time
                          ? "border-black bg-black text-white"
                          : "hover:border-black"
                      }`}
                    >
                      {time}
                    </button>
                  ))}

                </div>
              )}
            </div>

            {/* CUSTOMER FORM */}

            {selectedTime && (
              <form
                onSubmit={handleBooking}
                className="mt-8 border-t pt-7"
              >

                <h3 className="mb-5 font-semibold">
                  Your details
                </h3>

                <div className="space-y-4">

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Full name
                    </label>

                    <input
                      required
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter your full name"
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Email address
                    </label>

                    <input
                      required
                      type="email"
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          email: e.target.value,
                        })
                      }
                      placeholder="Enter your email"
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Message (optional)
                    </label>

                    <textarea
                      rows={3}
                      value={customer.message}
                      onChange={(e) =>
                        setCustomer({
                          ...customer,
                          message: e.target.value,
                        })
                      }
                      placeholder="Anything you'd like the creator to know?"
                      className="w-full resize-none rounded-lg border px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>

                </div>

                {error && (
                  <p className="mt-4 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 w-full rounded-lg bg-black py-3.5 font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {submitting
                    ? "Submitting..."
                    : "Confirm booking request"}
                </button>

              </form>
            )}

          </section>

          {/* BOOKING SUMMARY */}

          <aside className="h-fit rounded-2xl border bg-white p-6">

            <h3 className="text-lg font-semibold">
              Booking summary
            </h3>

            <div className="mt-6 space-y-5">

              <div>
                <p className="text-xs text-gray-500">SESSION</p>
                <p className="mt-1 font-medium">
                  {creator.sessionTitle}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">DURATION</p>
                <p className="mt-1 font-medium">
                  {creator.duration} minutes
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">DATE</p>
                <p className="mt-1 font-medium">
                  {selectedDate
                    ? formatDate(selectedDate)
                    : "Not selected"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">TIME</p>
                <p className="mt-1 font-medium">
                  {selectedTime || "Not selected"}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Globe size={15} />
                {availability.timezone || "Asia/Kolkata"}
              </div>

            </div>

            <div className="my-6 border-t" />

            <div className="flex items-center justify-between">
              <span className="font-medium">Total</span>

              <span className="text-2xl font-bold">
                {creator.currency}{creator.price}
              </span>
            </div>

            <p className="mt-4 text-xs text-gray-400">
              Payment integration will be added separately.
            </p>

          </aside>

        </div>

        <footer className="mt-8 text-center text-xs text-gray-400">
          Powered by Creators.app
        </footer>

      </div>
    </main>
  );
}
