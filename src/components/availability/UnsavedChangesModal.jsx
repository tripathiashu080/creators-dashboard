
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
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

export default function UnavailableDaysModal({
  isOpen,
  unavailableDates = [],
  onClose,
  onAdd,
}) {
  // Use a deterministic initial value during prerender.
  const [month, setMonth] = useState(null);
  const [todayKey, setTodayKey] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [note, setNote] = useState("");

  const unavailableSet = useMemo(
    () => new Set(unavailableDates),
    [unavailableDates]
  );

  // Read the current date only after the component mounts.
  useEffect(() => {
    if (!isOpen) return;

    const today = new Date();

    setMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );

    setTodayKey(toDateKey(today));
    setStartDate("");
    setEndDate("");
    setNote("");
  }, [isOpen]);

  // Do not render the calendar until the current date is initialized.
  if (!isOpen || !month || !todayKey) return null;

  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  ).getDay();

  // Monday-first calendar.
  const mondayOffset = (firstDay + 6) % 7;

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array(mondayOffset).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const selectedDates = () => {
    if (!startDate) return [];

    const start = fromDateKey(startDate);
    const end = fromDateKey(endDate || startDate);
    const dates = [];

    const cursor = new Date(start);

    while (cursor <= end) {
      dates.push(toDateKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }

    return dates;
  };

  const handleDateClick = (dateKey) => {
    if (
      dateKey < todayKey ||
      unavailableSet.has(dateKey)
    ) {
      return;
    }

    if (
      !startDate ||
      endDate ||
      dateKey < startDate
    ) {
      setStartDate(dateKey);
      setEndDate("");
      return;
    }

    setEndDate(dateKey);
  };

  const handleAdd = () => {
    if (!startDate) return;

    const dates = selectedDates().filter(
      (date) => !unavailableSet.has(date)
    );

    if (!dates.length) return;

    onAdd(dates, note.trim());
  };

  const formatDate = (key) =>
    fromDateKey(key).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const isSelected = (key) => {
    if (!startDate) return false;

    const end = endDate || startDate;

    return key >= startDate && key <= end;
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

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="unavailable-modal-title"
        className="w-full max-w-[440px] rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between">
          <div>
            <h2
              id="unavailable-modal-title"
              className="text-base font-semibold text-[#191a1f]"
            >
              Add unavailable days
            </h2>

            <p className="mt-1 text-xs text-[#777984]">
              Select the dates when you won't be available.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close modal"
          >
            <X size={17} />
          </button>
        </div>

        {/* MONTH NAVIGATION */}
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="rounded-lg border p-2 hover:bg-gray-50"
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>

          <h3 className="text-sm font-semibold text-[#292a30]">
            {month.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </h3>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="rounded-lg border p-2 hover:bg-gray-50"
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* CALENDAR */}
        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {[
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun",
          ].map((day) => (
            <div
              key={day}
              className="py-2 text-[10px] font-medium text-gray-400"
            >
              {day}
            </div>
          ))}

          {calendarCells.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} />;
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
            const isToday = key === todayKey;

            return (
              <button
                key={key}
                type="button"
                disabled={past || blocked}
                onClick={() => handleDateClick(key)}
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-xs transition
                  ${
                    selected
                      ? "bg-[#191a1f] text-white"
                      : isToday
                      ? "border border-[#191a1f] text-[#191a1f]"
                      : "text-[#34353b] hover:bg-gray-100"
                  }
                  ${
                    past || blocked
                      ? "cursor-not-allowed text-gray-300 line-through"
                      : ""
                  }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* SELECTED RANGE */}
        <div className="mt-5 rounded-xl bg-[#f5f6f8] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#292a30]">
            <CalendarDays size={14} />
            Selected dates
          </div>

          <p className="mt-2 text-xs text-[#666872]">
            {startDate
              ? endDate
                ? `${formatDate(startDate)} – ${formatDate(endDate)}`
                : formatDate(startDate)
              : "Choose a start date and an end date."}
          </p>
        </div>

        {/* REASON */}
        <div className="mt-4">
          <label
            htmlFor="unavailable-note"
            className="mb-2 block text-xs font-medium text-[#34353b]"
          >
            Reason (optional)
          </label>

          <input
            id="unavailable-note"
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={100}
            placeholder="e.g. Travelling, Personal leave"
            className="h-10 w-full rounded-lg border border-[#dedfe3] px-3 text-xs outline-none focus:border-[#999]"
          />
        </div>

        {/* ACTIONS */}
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 rounded-lg border border-[#dedfe3] text-xs font-semibold text-[#34353b] hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!startDate}
            className="h-10 flex-1 rounded-lg bg-[#191a1f] text-xs font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add unavailable days
          </button>
        </div>
      </section>
    </div>
  );
}
