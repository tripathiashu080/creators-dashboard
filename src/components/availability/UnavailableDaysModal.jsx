
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const fromDateKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const formatDate = (key, options = {}) =>
  fromDateKey(key).toLocaleDateString("en-US", {
    weekday: options.weekday ? "short" : undefined,
    day: "numeric",
    month: "short",
    year: options.year === false ? undefined : "numeric",
  });

export default function UnavailableDaysModal({
  isOpen,
  unavailableDates = [],
  onClose,
  onAdd,
  bookedCalls = [],
}) {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [note, setNote] = useState("");

  const todayKey = toDateKey(new Date());

  const unavailableSet = useMemo(
    () => new Set(unavailableDates),
    [unavailableDates]
  );

  useEffect(() => {
    if (isOpen) {
      setStartDate("");
      setEndDate("");
      setNote("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  ).getDay();

  const mondayOffset = (firstDay + 6) % 7;

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const getSelectedDates = () => {
    if (!startDate) return [];

    const start = fromDateKey(startDate);
    const end = fromDateKey(endDate || startDate);
    const result = [];
    const cursor = new Date(start);

    while (cursor <= end) {
      result.push(toDateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }

    return result;
  };

  const selectedDates = getSelectedDates();

  const availableSelectedDates = selectedDates.filter(
    (date) => !unavailableSet.has(date)
  );

  const handleDateClick = (key) => {
    if (key < todayKey || unavailableSet.has(key)) return;

    if (!startDate || endDate || key < startDate) {
      setStartDate(key);
      setEndDate("");
      return;
    }

    setEndDate(key);
  };

  const changeMonth = (amount) => {
    setMonth(
      new Date(
        month.getFullYear(),
        month.getMonth() + amount,
        1
      )
    );
  };

  const isSelected = (key) => {
    if (!startDate) return false;

    return key >= startDate && key <= (endDate || startDate);
  };

  const isRangeMiddle = (key) => {
    return (
      startDate &&
      endDate &&
      key > startDate &&
      key < endDate
    );
  };

  const selectionLabel = () => {
    if (!startDate) return "Select dates from the calendar";

    const count = availableSelectedDates.length;

    if (!endDate) {
      return `${formatDate(startDate, {
        weekday: true,
        year: false,
      })} · 1 day unavailable`;
    }

    return `${formatDate(startDate, {
      weekday: true,
      year: false,
    })} – ${formatDate(endDate, {
      weekday: true,
      year: false,
    })} · ${count} days unavailable`;
  };

  const overlappingBookings = bookedCalls.filter((booking) => {
    const bookingDate = booking.date || booking.startDate;

    if (!bookingDate) return false;

    const key =
      typeof bookingDate === "string"
        ? bookingDate.slice(0, 10)
        : toDateKey(new Date(bookingDate));

    return selectedDates.includes(key);
  });

  const monthLabel = month.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="unavailable-modal-title"
        className="my-auto w-[480px] max-w-[calc(100vw-32px)] rounded-[16px] bg-white px-6 py-6 shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between">
          <div>
            <h2
              id="unavailable-modal-title"
              className="text-[16px] font-semibold leading-5 tracking-[-0.3px] text-[#191a1f]"
            >
              Add unavailable days
            </h2>

            <p className="mt-1 text-[11px] leading-[17px] text-[#777984]">
              Pick the days you're not available. No one can book you on these days.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="ml-3 rounded-md p-1 text-[#777984] hover:bg-gray-100"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* CALENDAR */}
        <div className="mt-4 rounded-[12px] border border-[#e2e3e6] px-3 py-3">
          {/* MONTH HEADER */}
          <div className="flex h-7 items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#888990] hover:bg-[#f4f4f5]"
            >
              <ChevronLeft size={16} />
            </button>

            <h3 className="text-[12px] font-semibold text-[#25262b]">
              {monthLabel}
            </h3>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#888990] hover:bg-[#f4f4f5]"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* WEEK DAYS */}
          <div className="mt-1 grid grid-cols-7">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(
              (day) => (
                <div
                  key={day}
                  className="flex h-[30px] items-center justify-center text-[9px] font-medium text-[#92939a]"
                >
                  {day}
                </div>
              )
            )}
          </div>

          {/* DATE GRID */}
          <div className="grid grid-cols-7">
            {calendarCells.map((day, index) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="h-[36px]"
                  />
                );
              }

              const key = toDateKey(
                new Date(
                  month.getFullYear(),
                  month.getMonth(),
                  day
                )
              );

              const past = key < todayKey;
              const blocked = unavailableSet.has(key);
              const selected = isSelected(key);
              const middle = isRangeMiddle(key);
              const isStart = key === startDate;
              const isEnd = key === (endDate || startDate);
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  className={`relative flex h-[36px] items-center justify-center ${
                    middle ? "bg-[#e9e9eb]" : ""
                  } ${isStart ? "rounded-l-[8px]" : ""} ${
                    isEnd ? "rounded-r-[8px]" : ""
                  }`}
                >
                  <button
                    type="button"
                    disabled={past || blocked}
                    onClick={() => handleDateClick(key)}
                    aria-label={formatDate(key)}
                    aria-pressed={selected}
                    className={`
                      relative z-10 flex h-[32px] w-[32px]
                      items-center justify-center rounded-[8px]
                      text-[11px] font-medium transition-colors
                      ${
                        isStart || isEnd
                          ? "bg-[#19191d] text-white"
                          : middle
                          ? "bg-transparent text-[#292a30]"
                          : isToday
                          ? "border border-[#19191d] text-[#19191d]"
                          : "text-[#303139] hover:bg-[#f1f1f2]"
                      }
                      ${
                        past || blocked
                          ? "cursor-not-allowed text-[#c9c9cd] line-through"
                          : "cursor-pointer"
                      }
                    `}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>

          {/* EXISTING UNAVAILABLE DATES */}
          {unavailableDates.length > 0 && (
            <p className="mt-2 px-1 text-[9px] leading-[14px] text-[#92939a]">
              {unavailableDates.length === 1
                ? `${formatDate(unavailableDates[0])} is already unavailable`
                : `${unavailableDates.length} dates are already unavailable`}
            </p>
          )}
        </div>

        {/* SELECTED RANGE SUMMARY */}
        <div className="mt-4 flex min-h-[34px] items-center gap-2 rounded-[9px] bg-[#f1f1ef] px-3 py-2">
          <CalendarDays
            size={13}
            className="shrink-0 text-[#62636a]"
          />

          <p className="text-[10px] font-semibold text-[#303139]">
            {selectionLabel()}
          </p>
        </div>

        {/* NOTE */}
        <div className="mt-4">
          <label
            htmlFor="unavailable-note"
            className="mb-2 block text-[10px] font-semibold text-[#34353b]"
          >
            Note for yourself (optional)
          </label>

          <input
            id="unavailable-note"
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={100}
            placeholder="e.g. Travelling, Personal leave"
            className="h-[35px] w-full rounded-[8px] border border-[#dedfe3] bg-white px-3 text-[11px] text-[#292a30] outline-none placeholder:text-[#a0a1a8] focus:border-[#a5a5aa]"
          />
        </div>

        {/* BOOKED CALLS WARNING */}
        {overlappingBookings.length > 0 && (
          <div className="mt-4 rounded-[10px] bg-[#fff3e2] px-3.5 py-3">
            <div className="flex items-center gap-2 text-[#a96b17]">
              <AlertTriangle size={13} />
              <p className="text-[11px] font-semibold">
                {overlappingBookings.length} booked calls fall on these days
              </p>
            </div>

            <div className="mt-2 space-y-1.5">
              {overlappingBookings.map((booking, index) => (
                <div
                  key={booking._id || booking.id || index}
                  className="flex flex-wrap items-center gap-1 text-[10px] text-[#373238]"
                >
                  <span className="font-semibold">
                    {booking.name || booking.clientName || "Booked call"}
                  </span>

                  <span className="text-[#77716b]">
                    {booking.date
                      ? formatDate(booking.date.slice(0, 10), {
                          weekday: true,
                          year: false,
                        })
                      : ""}
                    {booking.time ? ` · ${booking.time}` : ""}
                    {booking.type ? ` · ${booking.type}` : ""}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-2 text-[10px] leading-[15px] text-[#a36c20]">
              These calls stay booked. If you can't make one, cancel it
              from Upcoming — they'll get your booking link to pick another time.
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-[35px] min-w-[74px] rounded-[8px] border border-[#dedfe3] bg-white px-4 text-[11px] font-semibold text-[#303139] transition hover:bg-[#f7f7f8]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              if (!startDate || availableSelectedDates.length === 0) return;
              onAdd(availableSelectedDates, note.trim());
            }}
            disabled={
              !startDate || availableSelectedDates.length === 0
            }
            className="h-[35px] rounded-[8px] bg-[#19191d] px-4 text-[11px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add unavailable days
          </button>
        </div>
      </section>
    </div>
  );
}
