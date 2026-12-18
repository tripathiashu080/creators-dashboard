
"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function TimeSelect({
  value,
  options,
  onChange,
  disabledOptions = [],
  label = "Select time",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selectedRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (open && selectedRef.current) {
      selectedRef.current.scrollIntoView({
        block: "nearest",
      });
    }
  }, [open]);

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className={`flex h-[28px] min-w-[82px] items-center justify-between gap-1 rounded-md bg-transparent px-1.5 text-[11px] font-medium text-[#292a30] outline-none transition hover:bg-[#f5f5f6] focus-visible:ring-2 focus-visible:ring-[#bfc0c5] ${
          open ? "bg-[#f5f5f6]" : ""
        }`}
      >
        <span>{value}</span>
        <ChevronDown
          size={12}
          className={`shrink-0 text-[#777984] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-[calc(100%+7px)] z-[100] w-[164px] overflow-hidden rounded-[9px] border border-[#dedfe3] bg-white py-1 shadow-[0_8px_28px_rgba(0,0,0,0.14)]"
        >
          <div className="max-h-[220px] overflow-y-auto p-1">
            {options.map((option) => {
              const isSelected = option === value;
              const isDisabled = disabledOptions.includes(option);

              return (
                <button
                  key={option}
                  ref={isSelected ? selectedRef : null}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`flex min-h-[34px] w-full items-center justify-between rounded-md px-2.5 text-left text-[11px] transition ${
                    isSelected
                      ? "bg-[#f1f1f2] font-semibold text-[#202127]"
                      : "font-medium text-[#44454c] hover:bg-[#f6f6f7]"
                  } ${
                    isDisabled
                      ? "cursor-not-allowed text-[#c6c6ca] opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  <span>{option}</span>

                  {isSelected && (
                    <Check size={13} className="text-[#44454c]" />
                  )}

                  {isDisabled && !isSelected && (
                    <span className="text-[9px] text-[#aaa]">
                      In use
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#eeeeef] px-3 py-2">
            <p className="text-[9px] leading-[13px] text-[#999aa1]">
              Times already in your hours are greyed out.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
