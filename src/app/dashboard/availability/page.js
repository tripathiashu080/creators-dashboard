
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  Globe,
  Plus,
  Trash2,
  X,
  Shield,
  RotateCcw,
} from "lucide-react";

import CopyHoursModal from "@/components/availability/CopyHoursModal";
import UnavailableDaysModal from "@/components/availability/UnavailableDaysModal";
import UnsavedChangesModal from "@/components/availability/UnsavedChangesModal";
import TimeSelect from "./TimeSelect";

const initialDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const createInitialDays = () =>
  initialDays.map((name, index) => ({
    name,
    enabled: index !== 6,
    slots:
      index !== 6
        ? [
            {
              id: `${name.toLowerCase()}-slot-1`,
              start: "10:00 AM",
              end: "1:00 PM",
            },
          ]
        : [],
  }));

const defaultBookingRules = {
  breakBetweenCalls: "15 min",
  noticeBeforeBooking: "24 hours",
  bookUpTo: "30 days ahead",
};

const bookingRuleOptions = {
  breakBetweenCalls: [
    "0 min",
    "5 min",
    "10 min",
    "15 min",
    "30 min",
    "60 min",
  ],
  noticeBeforeBooking: [
    "1 hour",
    "2 hours",
    "4 hours",
    "12 hours",
    "24 hours",
    "48 hours",
  ],
  bookUpTo: [
    "7 days ahead",
    "14 days ahead",
    "30 days ahead",
    "60 days ahead",
    "90 days ahead",
  ],
};

const timeOptions = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
];

const defaultSlot = () => ({
  id: crypto.randomUUID(),
  start: "10:00 AM",
  end: "1:00 PM",
});

const timeToMinutes = (time) => {
  const [clock, period] = time.split(" ");
  let [hours, minutes] = clock.split(":").map(Number);

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

const hasSlotConflict = (
  day,
  currentSlotId,
  candidateStart,
  candidateEnd
) => {
  const start = timeToMinutes(candidateStart);
  const end = timeToMinutes(candidateEnd);

  if (start >= end) return true;

  return day.slots.some((other) => {
    if (other.id === currentSlotId) return false;

    const otherStart = timeToMinutes(other.start);
    const otherEnd = timeToMinutes(other.end);

    return start < otherEnd && end > otherStart;
  });
};

export default function Home() {
  const [days, setDays] = useState(createInitialDays);
  const [copySourceDay, setCopySourceDay] = useState(null);

  const [unavailableDates, setUnavailableDates] = useState([]);
  const [unavailableDateNotes, setUnavailableDateNotes] = useState([]);

  const [showUnavailableModal, setShowUnavailableModal] = useState(false);

  const [bookingRules, setBookingRules] = useState(defaultBookingRules);

  const [storageLoaded, setStorageLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const [savedData, setSavedData] = useState(null);

  const [activeTab, setActiveTab] = useState("availability");

  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [pendingActionUrl, setPendingActionUrl] = useState("");

  const currentData = {
    days,
    unavailableDates,
    unavailableDateNotes,
    bookingRules,
  };

  const hasUnsavedChanges =
    storageLoaded &&
    savedData !== null &&
    JSON.stringify(currentData) !== JSON.stringify(savedData);

  // LOAD AVAILABILITY
  useEffect(() => {
    let cancelled = false;

    async function loadAvailability() {
      try {
        const response = await fetch("/api/availability", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load availability."
          );
        }

        if (cancelled) return;

        const saved = result.availability || {};

        const loadedData = {
          days: Array.isArray(saved.days)
            ? saved.days
            : createInitialDays(),

          unavailableDates: Array.isArray(saved.unavailableDates)
            ? saved.unavailableDates
            : [],

          unavailableDateNotes: Array.isArray(
            saved.unavailableDateNotes
          )
            ? saved.unavailableDateNotes
            : [],

          bookingRules: {
            ...defaultBookingRules,
            ...(saved.bookingRules || {}),
          },
        };

        setDays(loadedData.days);
        setUnavailableDates(loadedData.unavailableDates);
        setUnavailableDateNotes(loadedData.unavailableDateNotes);
        setBookingRules(loadedData.bookingRules);
        setSavedData(loadedData);
      } catch (error) {
        console.error("Unable to load availability:", error);

        if (!cancelled) {
          setSaveStatus(
            "Unable to load saved availability. Check your connection and refresh."
          );
        }
      } finally {
        if (!cancelled) setStorageLoaded(true);
      }
    }

    loadAvailability();

    return () => {
      cancelled = true;
    };
  }, []);

  // SAVE AVAILABILITY
  const handleSaveAvailability = async () => {
    setSaving(true);
    setSaveStatus("");

    try {
      const response = await fetch("/api/availability", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          days,
          unavailableDates,
          unavailableDateNotes,
          bookingRules,
          timezone: "Asia/Kolkata",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to save availability."
        );
      }

      const saved = result.availability || {
        days,
        unavailableDates,
        unavailableDateNotes,
        bookingRules,
      };

      const normalizedData = {
        days: saved.days || days,
        unavailableDates:
          saved.unavailableDates || unavailableDates,
        unavailableDateNotes:
          saved.unavailableDateNotes || unavailableDateNotes,
        bookingRules: {
          ...defaultBookingRules,
          ...(saved.bookingRules || bookingRules),
        },
      };

      setDays(normalizedData.days);
      setUnavailableDates(normalizedData.unavailableDates);
      setUnavailableDateNotes(
        normalizedData.unavailableDateNotes
      );
      setBookingRules(normalizedData.bookingRules);

      setSavedData(normalizedData);
      setSaveStatus("Availability saved successfully!");

      return true;
    } catch (error) {
      console.error("Save failed:", error);
      setSaveStatus(
        error.message || "Unable to save availability."
      );

      return false;
    } finally {
      setSaving(false);
    }
  };

  // WARN BEFORE REFRESHING OR CLOSING THE BROWSER TAB
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () =>
      window.removeEventListener(
        "beforeunload",
        handleBeforeUnload
      );
  }, [hasUnsavedChanges]);

  // INTERCEPT INTERNAL NAVIGATION
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleDocumentClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = event.target.closest("a[href]");

      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const destination = new URL(
        anchor.href,
        window.location.href
      );

      if (destination.origin !== window.location.origin) return;
      if (destination.href === window.location.href) return;

      event.preventDefault();
      event.stopPropagation();

      setPendingAction("leave");
      setPendingActionUrl(destination.href);
      setShowUnsavedModal(true);
    };

    document.addEventListener(
      "click",
      handleDocumentClick,
      true
    );

    return () =>
      document.removeEventListener(
        "click",
        handleDocumentClick,
        true
      );
  }, [hasUnsavedChanges]);

  // PRICING TAB NAVIGATION
  const requestPricingTab = () => {
    if (hasUnsavedChanges) {
      setPendingAction("pricing");
      setPendingActionUrl("");
      setShowUnsavedModal(true);
      return;
    }

    setActiveTab("pricing");
  };

  // DISCARD CHANGES
  const handleDiscardChanges = () => {
    if (savedData) {
      setDays(savedData.days);
      setUnavailableDates(savedData.unavailableDates);
      setUnavailableDateNotes(savedData.unavailableDateNotes);
      setBookingRules(savedData.bookingRules);
    }

    setShowUnsavedModal(false);

    if (pendingAction === "pricing") {
      setActiveTab("pricing");
    } else if (pendingAction === "leave" && pendingActionUrl) {
      window.location.assign(pendingActionUrl);
    }

    setPendingAction(null);
    setPendingActionUrl("");
  };

  // SAVE AND CONTINUE
  const handleSaveAndContinue = async () => {
    const success = await handleSaveAvailability();

    if (!success) return;

    setShowUnsavedModal(false);

    if (pendingAction === "pricing") {
      setActiveTab("pricing");
    } else if (pendingAction === "leave" && pendingActionUrl) {
      window.location.assign(pendingActionUrl);
    }

    setPendingAction(null);
    setPendingActionUrl("");
  };

  // UPDATE DAY
  const updateDay = (dayIndex, callback) => {
    setDays((previous) =>
      previous.map((day, index) =>
        index === dayIndex ? callback(day) : day
      )
    );

    setSaveStatus("");
  };

  // ADD SLOT
  const addSlot = (dayIndex) => {
    updateDay(dayIndex, (day) => ({
      ...day,
      slots: [...day.slots, defaultSlot()],
    }));
  };

  // UPDATE SLOT
  const updateSlot = (dayIndex, slotId, field, value) => {
    updateDay(dayIndex, (day) => {
      const updatedSlots = day.slots.map((slot) => {
        if (slot.id !== slotId) return slot;

        const updatedSlot = {
          ...slot,
          [field]: value,
        };

        if (
          timeToMinutes(updatedSlot.start) >=
          timeToMinutes(updatedSlot.end)
        ) {
          return slot;
        }

        if (
          hasSlotConflict(
            day,
            slotId,
            updatedSlot.start,
            updatedSlot.end
          )
        ) {
          return slot;
        }

        return updatedSlot;
      });

      return {
        ...day,
        slots: updatedSlots,
      };
    });
  };

  // REMOVE SLOT
  const removeSlot = (dayIndex, slotId) => {
    updateDay(dayIndex, (day) => ({
      ...day,
      slots: day.slots.filter(
        (slot) => slot.id !== slotId
      ),
    }));
  };

  // ENABLE / DISABLE DAY
  const toggleDay = (dayIndex) => {
    const currentDay = days[dayIndex];

    const newSlot =
      !currentDay.enabled && currentDay.slots.length === 0
        ? defaultSlot()
        : null;

    updateDay(dayIndex, (day) => ({
      ...day,
      enabled: !day.enabled,
      slots:
        !day.enabled && day.slots.length === 0
          ? [newSlot]
          : day.slots,
    }));
  };

  // COPY HOURS
  const handleCopyHours = (sourceDay, targetDays) => {
    const copiedSlotsByDay = Object.fromEntries(
      targetDays.map((dayName) => [
        dayName,
        sourceDay.slots.map((slot) => ({
          ...slot,
          id: crypto.randomUUID(),
        })),
      ])
    );

    setDays((previous) =>
      previous.map((day) => {
        if (!targetDays.includes(day.name)) return day;

        return {
          ...day,
          enabled: true,
          slots: copiedSlotsByDay[day.name],
        };
      })
    );

    setSaveStatus("");
  };

  // ADD UNAVAILABLE DATES
  const handleAddUnavailableDates = (dates, note = "") => {
    setUnavailableDates((previous) =>
      [...new Set([...previous, ...dates])].sort()
    );

    setUnavailableDateNotes((previous) => {
      const updated = previous.filter(
        (item) => !dates.includes(item.date)
      );

      return [
        ...updated,
        ...dates.map((date) => ({
          date,
          note: note.slice(0, 100),
        })),
      ];
    });

    setShowUnavailableModal(false);
    setSaveStatus("");
  };

  // REMOVE A GROUP OF UNAVAILABLE DATES
  const removeUnavailableGroup = (dates) => {
    setUnavailableDates((previous) =>
      previous.filter((date) => !dates.includes(date))
    );

    setUnavailableDateNotes((previous) =>
      previous.filter((item) => !dates.includes(item.date))
    );

    setSaveStatus("");
  };

  // GET UNAVAILABLE NOTE
  const getUnavailableNote = (date) =>
    unavailableDateNotes.find(
      (item) => item.date === date
    )?.note || "";

  // UPDATE BOOKING RULES
  const updateBookingRule = (key, value) => {
    setBookingRules((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaveStatus("");
  };

  // RESET BOOKING RULES
  const resetBookingRules = () => {
    setBookingRules({
      ...defaultBookingRules,
    });

    setSaveStatus("");
  };

  // FORMAT DATE
  const formatDate = (date) => {
    const [year, month, day] = date.split("-");

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // FORMAT UNAVAILABLE DATE
  const getUnavailableDateParts = (date) => {
    const [year, month, day] = date.split("-");

    const dateObject = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    return {
      month: dateObject
        .toLocaleDateString("en-US", {
          month: "short",
        })
        .toUpperCase(),
      day: dateObject.getDate(),
    };
  };

  // GROUP CONSECUTIVE DATES WITH THE SAME NOTE
  const getUnavailableGroups = () => {
    const sortedDates = [...unavailableDates].sort();

    const groups = [];

    sortedDates.forEach((date) => {
      const note = getUnavailableNote(date);

      const currentDate = new Date(`${date}T00:00:00`);

      const lastGroup = groups[groups.length - 1];

      if (lastGroup) {
        const previousDate = new Date(
          `${lastGroup.dates[lastGroup.dates.length - 1]}T00:00:00`
        );

        const difference =
          (currentDate - previousDate) /
          (1000 * 60 * 60 * 24);

        if (
          difference === 1 &&
          lastGroup.note === note
        ) {
          lastGroup.dates.push(date);
          return;
        }
      }

      groups.push({
        dates: [date],
        note,
      });
    });

    return groups;
  };

  // FORMAT GROUP DATE RANGE
  const formatUnavailableRange = (dates) => {
    const first = getUnavailableDateParts(dates[0]);
    const last = getUnavailableDateParts(
      dates[dates.length - 1]
    );

    if (dates.length === 1) {
      return `${first.day}`;
    }

    if (first.month === last.month) {
      return `${first.day}–${last.day}`;
    }

    return `${first.day} ${first.month} – ${last.day} ${last.month}`;
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-[1380px]">

        {/* HEADER */}
        <header className="mb-3">
          <Link
            href="/dashboard/bookings"
            className="mb-5 inline-flex items-center gap-2 text-xs text-[#64666f] transition hover:text-black"
          >
            <span className="text-base">←</span>
            Bookings
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-[24px] font-semibold tracking-[-0.6px] text-[#191a1f]">
                Availability
              </h1>

              <p className="mt-1 text-[13px] leading-5 text-[#737580]">
                Set when people can book you, and what your calls cost.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="flex h-[40px] items-center gap-2 rounded-lg border border-[#e1e2e6] bg-white px-4 text-[12px] font-medium text-[#33343a] hover:bg-gray-50"
              >
                <Globe size={13} />
                Asia/Kolkata (IST)
                <span className="text-[10px]">⌄</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAvailability}
                disabled={!storageLoaded || saving}
                className="h-[40px] rounded-lg bg-[#17171b] px-5 text-[12px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#e6e6e6] disabled:text-[#999]"
              >
                {saving ? "Saving..." : "Save availability"}
              </button>
            </div>
          </div>
        </header>

        {/* AVAILABILITY / PRICING TABS */}
        <div className="mb-4 inline-flex rounded-lg border border-[#e1e2e6] bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("availability")}
            className={`flex h-[32px] items-center gap-2 rounded-md px-4 text-[12px] font-semibold transition ${
              activeTab === "availability"
                ? "bg-[#191a1f] text-white"
                : "text-[#73747c] hover:bg-gray-50"
            }`}
          >
            Availability
          </button>

          <button
            type="button"
            onClick={requestPricingTab}
            className={`flex h-[32px] items-center gap-2 rounded-md px-4 text-[12px] font-semibold transition ${
              activeTab === "pricing"
                ? "bg-[#191a1f] text-white"
                : "text-[#73747c] hover:bg-gray-50"
            }`}
          >
            Pricing
          </button>
        </div>

        {/* SAVE STATUS */}
        {saveStatus && (
          <div
            role="status"
            className={`mb-4 rounded-lg border px-4 py-3 text-xs ${
              saveStatus.includes("successfully")
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {saveStatus}
          </div>
        )}

        {activeTab === "availability" ? (
          <>
            {/* MAIN GRID */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.8fr_1fr]">

              {/* WEEKLY HOURS */}
              <section className="rounded-[13px] border border-[#e2e3e7] bg-white p-5 sm:p-6">
                <h2 className="text-[15px] font-semibold tracking-[-0.2px] text-[#222329]">
                  Weekly hours
                </h2>

                <p className="mt-1 max-w-[600px] text-[12px] leading-[18px] text-[#777984]">
                  Set when you're free. Fans and brands book from these hours —
                  you approve every request. Brand calls follow your AI agent's
                  hours while it's on.
                </p>

                <div className="mt-4">
                  {days.map((day, dayIndex) => (
                    <div
                      key={day.name}
                      className="grid grid-cols-[105px_minmax(0,1fr)_36px] items-center gap-2 border-b border-[#e6e7e9] py-[12px] last:border-0 sm:grid-cols-[122px_minmax(0,1fr)_40px]"
                    >
                      {/* DAY NAME */}
                      <div className="flex min-w-0 items-center gap-3">
                        <input
                          type="checkbox"
                          checked={day.enabled}
                          onChange={() => toggleDay(dayIndex)}
                          className="h-[17px] w-[17px] shrink-0 cursor-pointer accent-[#17171b]"
                          aria-label={`Enable ${day.name}`}
                        />

                        <span
                          className={`text-[13px] font-semibold ${
                            day.enabled
                              ? "text-[#25262b]"
                              : "text-[#a1a2a9]"
                          }`}
                        >
                          {day.name}
                        </span>
                      </div>

                      {/* TIME SLOTS */}
                      <div className="min-w-0">
                        {!day.enabled ? (
                          <span className="text-[11px] text-[#a0a1a8]">
                            Unavailable
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {day.slots.map((slot) => (
                              <div
                                key={slot.id}
                                className="flex h-[29px] items-center rounded-[8px] border border-[#dedfe3] bg-white px-2"
                              >
                                <TimeSelect
                                  value={slot.start}
                                  options={timeOptions}
                                  onChange={(value) =>
                                    updateSlot(
                                      dayIndex,
                                      slot.id,
                                      "start",
                                      value
                                    )
                                  }
                                  disabledOptions={timeOptions.filter(
                                    (time) =>
                                      hasSlotConflict(
                                        day,
                                        slot.id,
                                        time,
                                        slot.end
                                      )
                                  )}
                                  label={`${day.name} start time`}
                                />

                                <span className="mx-1 text-[10px] text-[#777984]">
                                  –
                                </span>

                                <TimeSelect
                                  value={slot.end}
                                  options={timeOptions}
                                  onChange={(value) =>
                                    updateSlot(
                                      dayIndex,
                                      slot.id,
                                      "end",
                                      value
                                    )
                                  }
                                  disabledOptions={timeOptions.filter(
                                    (time) =>
                                      hasSlotConflict(
                                        day,
                                        slot.id,
                                        slot.start,
                                        time
                                      )
                                  )}
                                  label={`${day.name} end time`}
                                />

                                {day.slots.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeSlot(dayIndex, slot.id)
                                    }
                                    className="ml-1 rounded p-0.5 text-[#999] hover:bg-red-50 hover:text-red-500"
                                    aria-label="Remove time slot"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() => addSlot(dayIndex)}
                              className="flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-[8px] border border-[#dedfe3] text-[#34353b] transition hover:bg-gray-50"
                              aria-label={`Add time slot for ${day.name}`}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* COPY */}
                      <button
                        type="button"
                        onClick={() => setCopySourceDay(day)}
                        disabled={!day.enabled || day.slots.length === 0}
                        className="justify-self-end text-[11px] text-[#858690] hover:text-black disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Copy
                      </button>
                    </div>
                  ))}
                </div>

                {/* INFORMATION NOTE */}
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#f5f6f9] px-3 py-3">
                  <Shield
                    size={13}
                    className="mt-0.5 shrink-0 text-[#555762]"
                  />

                  <p className="text-[10px] leading-[15px] text-[#555762]">
                    Changes to your hours only apply to new bookings — calls
                    already booked won't change. Every request needs your
                    approval, and unanswered requests expire 48h or 2h before
                    the call.
                  </p>
                </div>
              </section>

              {/* RIGHT SIDEBAR */}
              <div className="space-y-4">

                {/* UNAVAILABLE DAYS - FIGMA DESIGN */}
                <section className="rounded-[13px] border border-[#e2e3e7] bg-white p-5">
                  <h2 className="text-[14px] font-semibold text-[#25262b]">
                    Unavailable days
                  </h2>

                  <p className="mt-2 text-[11px] leading-[17px] text-[#777984]">
                    No one can book you on these days. If your AI agent is on,
                    it still takes brand calls.
                  </p>

                  {unavailableDates.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {getUnavailableGroups().map((group) => {
                        const first = getUnavailableDateParts(
                          group.dates[0]
                        );

                        return (
                          <div
                            key={group.dates[0]}
                            className="flex min-h-[57px] items-center gap-3 rounded-[10px] bg-[#f3f3f2] px-3 py-2"
                          >
                            {/* DATE RANGE */}
                            <div className="w-[44px] shrink-0 text-center">
                              <p className="text-[8px] font-semibold tracking-wide text-[#858894]">
                                {first.month}
                              </p>

                              <p className="text-[14px] font-semibold leading-[18px] text-[#25262b]">
                                {formatUnavailableRange(group.dates)}
                              </p>
                            </div>

                            {/* NOTE */}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-semibold text-[#292a30]">
                                {group.note || "Unavailable"}
                              </p>

                              <p className="mt-0.5 text-[10px] text-[#777984]">
                                Unavailable all day
                              </p>
                            </div>

                            {/* REMOVE DATE RANGE */}
                            <button
                              type="button"
                              onClick={() =>
                                removeUnavailableGroup(group.dates)
                              }
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#92939a] transition hover:bg-white hover:text-red-500"
                              aria-label="Remove unavailable date range"
                            >
                              <X
                                size={14}
                                strokeWidth={1.5}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowUnavailableModal(true)}
                    className="mt-3 flex h-[36px] w-full items-center justify-center rounded-[9px] border border-[#dedfe3] bg-white text-[11px] font-semibold text-[#303139] transition hover:bg-[#f8f8f8]"
                  >
                    Add unavailable days
                  </button>
                </section>

                {/* BOOKING RULES */}
                <section className="rounded-[13px] border border-[#e2e3e7] bg-white p-5">
                  <h2 className="text-[14px] font-semibold text-[#25262b]">
                    Booking rules
                  </h2>

                  <p className="mt-2 text-[11px] leading-[17px] text-[#858690]">
                    Recommended settings — most creators keep these.
                  </p>

                  <div className="mt-3 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="breakBetweenCalls"
                        className="text-[11px] font-medium text-[#33343a]"
                      >
                        Break between calls
                      </label>

                      <select
                        id="breakBetweenCalls"
                        value={bookingRules.breakBetweenCalls}
                        onChange={(e) =>
                          updateBookingRule(
                            "breakBetweenCalls",
                            e.target.value
                          )
                        }
                        className="h-[32px] max-w-[120px] rounded-lg bg-[#f3f4f7] px-2.5 text-[11px] font-medium text-[#292a30] outline-none"
                      >
                        {bookingRuleOptions.breakBetweenCalls.map(
                          (value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="noticeBeforeBooking"
                        className="text-[11px] font-medium text-[#33343a]"
                      >
                        Notice before a booking
                      </label>

                      <select
                        id="noticeBeforeBooking"
                        value={bookingRules.noticeBeforeBooking}
                        onChange={(e) =>
                          updateBookingRule(
                            "noticeBeforeBooking",
                            e.target.value
                          )
                        }
                        className="h-[32px] max-w-[120px] rounded-lg bg-[#f3f4f7] px-2.5 text-[11px] font-medium text-[#292a30] outline-none"
                      >
                        {bookingRuleOptions.noticeBeforeBooking.map(
                          (value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="bookUpTo"
                        className="text-[11px] font-medium text-[#33343a]"
                      >
                        Book up to
                      </label>

                      <select
                        id="bookUpTo"
                        value={bookingRules.bookUpTo}
                        onChange={(e) =>
                          updateBookingRule(
                            "bookUpTo",
                            e.target.value
                          )
                        }
                        className="h-[32px] max-w-[120px] rounded-lg bg-[#f3f4f7] px-2.5 text-[11px] font-medium text-[#292a30] outline-none"
                      >
                        {bookingRuleOptions.bookUpTo.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={resetBookingRules}
                    className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-[#414249] hover:text-black"
                  >
                    <RotateCcw size={11} />
                    Reset to recommended
                  </button>
                </section>

                {/* BARTER COLLABORATIONS */}
                <section className="rounded-[13px] border border-[#e2e3e7] bg-white p-5">
                  <h2 className="text-[14px] font-semibold text-[#25262b]">
                    Barter collaborations
                  </h2>

                  <p className="mt-2 text-[11px] leading-[17px] text-[#777984]">
                    Whether brands can offer you a product-exchange deal instead
                    of a paid one — based on your Instagram follower count.
                  </p>

                  <div className="mt-3 flex items-start gap-2">
                    <span className="mt-[4px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#17171b]" />

                    <p className="text-[10px] font-semibold leading-[15px] text-[#292a30]">
                      Available to you — under 10,000 Instagram followers
                    </p>
                  </div>

                  <p className="mt-2 text-[10px] leading-[15px] text-[#777984]">
                    AI never takes a barter call, even if your AI agent is on.
                    You'll handle those yourself.
                  </p>
                </section>
              </div>
            </div>
          </>
        ) : (
          /* PRICING TAB */
          <section className="rounded-xl border border-[#e2e3e7] bg-white p-6">
            <h2 className="text-[15px] font-semibold text-[#222329]">
              Pricing
            </h2>

            <p className="mt-2 text-[12px] leading-5 text-[#777984]">
              Manage your call pricing here. Your availability settings are
              saved separately.
            </p>

            <div className="mt-5 rounded-lg border border-dashed border-[#dedfe3] bg-[#fafafa] p-5">
              <p className="text-[12px] font-medium text-[#33343a]">
                Pricing settings
              </p>

              <p className="mt-1 text-[11px] text-[#858690]">
                Pricing controls can be added here while preserving your
                availability settings.
              </p>
            </div>
          </section>
        )}
      </div>

      {/* COPY HOURS MODAL */}
      <CopyHoursModal
        key={copySourceDay?.name || "copy-hours"}
        sourceDay={copySourceDay}
        days={days}
        onClose={() => setCopySourceDay(null)}
        onCopy={handleCopyHours}
      />

      {/* UNAVAILABLE DAYS MODAL */}
      <UnavailableDaysModal
        isOpen={showUnavailableModal}
        unavailableDates={unavailableDates}
        onClose={() => setShowUnavailableModal(false)}
        onAdd={handleAddUnavailableDates}
      />

      {/* UNSAVED CHANGES MODAL */}
      <UnsavedChangesModal
        isOpen={showUnsavedModal}
        mode={pendingAction === "pricing" ? "pricing" : "leave"}
        saving={saving}
        onDiscard={handleDiscardChanges}
        onCancel={() => {
          setShowUnsavedModal(false);
          setPendingAction(null);
          setPendingActionUrl("");
        }}
        onSave={handleSaveAndContinue}
      />
    </DashboardLayout>
  );
}
