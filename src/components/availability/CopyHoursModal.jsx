
"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function CopyHoursModal({
  sourceDay,
  days,
  onClose,
  onCopy,
}) {
  const [selectedDays, setSelectedDays] = useState([]);

  if (!sourceDay) return null;

  const availableDays = days.filter(
    (day) => day.name !== sourceDay.name
  );

  const areHoursEqual = (day) => {
    if (!day.enabled || !sourceDay.enabled) return false;

    const sourceSlots = sourceDay.slots || [];
    const targetSlots = day.slots || [];

    return (
      sourceSlots.length === targetSlots.length &&
      sourceSlots.every(
        (slot, index) =>
          slot.start === targetSlots[index]?.start &&
          slot.end === targetSlots[index]?.end
      )
    );
  };

  const toggleDay = (dayName) => {
    setSelectedDays((previous) =>
      previous.includes(dayName)
        ? previous.filter((name) => name !== dayName)
        : [...previous, dayName]
    );
  };

  const selectableDays = availableDays.filter(
    (day) => !areHoursEqual(day)
  );

  const handleCopy = () => {
    if (!selectedDays.length) return;
    onCopy(sourceDay, selectedDays);
    onClose();
  };

  const sourceHours = sourceDay.slots
    .map((slot) => `${slot.start} – ${slot.end}`)
    .join(", ");

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[400px] rounded-xl border border-gray-100 bg-white p-5 shadow-2xl">

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-[#222329]">
            Copy {sourceDay.name}'s hours to
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-black"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-4 text-[10px] leading-4 text-gray-500">
          {sourceHours || "No hours available"}
        </p>

        <div className="mb-3 space-y-0.5">
          {availableDays.map((day) => {
            const same = areHoursEqual(day);
            const selected = selectedDays.includes(day.name);

            return (
              <label
                key={day.name}
                className={`flex min-h-[30px] items-center justify-between rounded-md px-1.5 ${
                  same
                    ? "text-gray-400"
                    : "cursor-pointer hover:bg-gray-50"
                }`}
              >
                <span className="flex items-center gap-2 text-[11px] text-[#33343a]">
                  <input
                    type="checkbox"
                    checked={same || selected}
                    disabled={same}
                    onChange={() => toggleDay(day.name)}
                    className="h-[15px] w-[15px] accent-[#17171b] disabled:opacity-30"
                  />
                  {day.name}
                </span>

                <span className="text-[9px] text-gray-400">
                  {same
                    ? "Same hours"
                    : !day.enabled
                      ? "Turns it on"
                      : ""}
                </span>
              </label>
            );
          })}
        </div>

        <p className="mb-3 text-[9px] text-gray-400">
          Replaces the hours on the days you pick.
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-[32px] rounded-lg border border-gray-200 px-4 text-[10px] font-medium hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleCopy}
            disabled={selectedDays.length === 0}
            className="h-[32px] rounded-lg bg-[#17171b] px-4 text-[10px] font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            Copy to {selectedDays.length}{" "}
            {selectedDays.length === 1 ? "day" : "days"}
          </button>
        </div>
      </div>
    </div>
  );
}
