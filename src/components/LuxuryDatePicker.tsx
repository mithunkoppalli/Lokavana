"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// --- Types ---
interface LuxuryDatePickerProps {
  label: string;
  value: string; // ISO date string "YYYY-MM-DD"
  onChange: (date: string) => void;
  minDate?: string;
  disabled?: boolean;
  placeholder?: string;
  position?: "left" | "right" | "bottom";
}

// --- Helpers ---
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toISODateString(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// --- Component ---
export default function LuxuryDatePicker({
  label,
  value,
  onChange,
  minDate,
  disabled = false,
  placeholder = "Select date",
  position = "bottom",
}: LuxuryDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [animatingOut, setAnimatingOut] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"left" | "right" | null>(null);

  // Determine initial display month
  const initialDate = value ? new Date(value + "T00:00:00") : new Date();
  const [displayMonth, setDisplayMonth] = useState(initialDate.getMonth());
  const [displayYear, setDisplayYear] = useState(initialDate.getFullYear());

  const containerRef = useRef<HTMLDivElement>(null);

  const closeDropdown = useCallback(() => {
    setAnimatingOut(true);
    setTimeout(() => {
      setIsOpen(false);
      setAnimatingOut(false);
    }, 200);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, closeDropdown]);

  // Close on escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDropdown();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, closeDropdown]);

  const openDropdown = () => {
    if (disabled) return;
    // Sync display month to selected date when opening
    if (value) {
      const d = new Date(value + "T00:00:00");
      setDisplayMonth(d.getMonth());
      setDisplayYear(d.getFullYear());
    } else {
      const today = new Date();
      setDisplayMonth(today.getMonth());
      setDisplayYear(today.getFullYear());
    }
    setIsOpen(true);
  };

  const goToPrevMonth = () => {
    setSlideDirection("right");
    setTimeout(() => setSlideDirection(null), 300);
    if (displayMonth === 0) {
      setDisplayMonth(11);
      setDisplayYear((y) => y - 1);
    } else {
      setDisplayMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    setSlideDirection("left");
    setTimeout(() => setSlideDirection(null), 300);
    if (displayMonth === 11) {
      setDisplayMonth(0);
      setDisplayYear((y) => y + 1);
    } else {
      setDisplayMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (day: number) => {
    const dateStr = toISODateString(displayYear, displayMonth, day);
    onChange(dateStr);
    closeDropdown();
  };

  const isDateDisabled = (day: number): boolean => {
    if (!minDate) return false;
    const dateStr = toISODateString(displayYear, displayMonth, day);
    return dateStr < minDate;
  };

  const isSelectedDate = (day: number): boolean => {
    if (!value) return false;
    const dateStr = toISODateString(displayYear, displayMonth, day);
    return dateStr === value;
  };

  const isToday = (day: number): boolean => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === displayMonth &&
      today.getFullYear() === displayYear
    );
  };

  // Can we go to prev month? Only if prev month has some valid dates
  const canGoPrev = (): boolean => {
    if (!minDate) return true;
    const minD = new Date(minDate + "T00:00:00");
    const prevMonthEnd = new Date(displayYear, displayMonth, 0);
    return prevMonthEnd >= minD;
  };

  // Build calendar grid
  const daysInMonth = getDaysInMonth(displayYear, displayMonth);
  const firstDay = getFirstDayOfMonth(displayYear, displayMonth);
  const calendarDays: (number | null)[] = [];

  // Leading empty cells
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  // Day numbers
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  return (
    <div ref={containerRef} className="luxury-datepicker-container">
      {/* Label */}
      <label className="luxury-datepicker-label">{label}</label>

      {/* Trigger */}
      <button
        type="button"
        onClick={() => (isOpen ? closeDropdown() : openDropdown())}
        disabled={disabled}
        className={`luxury-datepicker-trigger ${disabled ? "luxury-datepicker-trigger--disabled" : ""} ${value ? "luxury-datepicker-trigger--filled" : ""}`}
      >
        {/* Calendar icon */}
        <svg
          className="luxury-datepicker-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span className={value ? "luxury-datepicker-value" : "luxury-datepicker-placeholder"}>
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        {/* Chevron */}
        <svg
          className={`luxury-datepicker-chevron ${isOpen ? "luxury-datepicker-chevron--open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown Calendar */}
      {isOpen && (
        <div className={`luxury-datepicker-dropdown luxury-datepicker-dropdown--${position} ${animatingOut ? "luxury-datepicker-dropdown--closing" : ""}`}>
          {/* Month/Year Header */}
          <div className="luxury-datepicker-header">
            <button
              type="button"
              onClick={goToPrevMonth}
              disabled={!canGoPrev()}
              className="luxury-datepicker-nav"
              aria-label="Previous month"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className={`luxury-datepicker-month-year ${slideDirection ? `luxury-datepicker-slide-${slideDirection}` : ""}`}>
              <span className="luxury-datepicker-month">{MONTH_NAMES[displayMonth]}</span>
              <span className="luxury-datepicker-year">{displayYear}</span>
            </div>

            <button
              type="button"
              onClick={goToNextMonth}
              className="luxury-datepicker-nav"
              aria-label="Next month"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Decorative separator */}
          <div className="luxury-datepicker-separator" />

          {/* Day labels */}
          <div className="luxury-datepicker-day-labels">
            {DAY_LABELS.map((d) => (
              <div key={d} className="luxury-datepicker-day-label">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="luxury-datepicker-grid">
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="luxury-datepicker-cell luxury-datepicker-cell--empty" />;
              }

              const isDisabled = isDateDisabled(day);
              const isSelected = isSelectedDate(day);
              const isTodayCell = isToday(day);

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectDate(day)}
                  className={`luxury-datepicker-cell
                    ${isDisabled ? "luxury-datepicker-cell--disabled" : "luxury-datepicker-cell--active"}
                    ${isSelected ? "luxury-datepicker-cell--selected" : ""}
                    ${isTodayCell && !isSelected ? "luxury-datepicker-cell--today" : ""}
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="luxury-datepicker-footer">
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const todayStr = toISODateString(today.getFullYear(), today.getMonth(), today.getDate());
                if (!minDate || todayStr >= minDate) {
                  onChange(todayStr);
                  closeDropdown();
                }
              }}
              className="luxury-datepicker-today-btn"
              disabled={minDate ? toISODateString(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) < minDate : false}
            >
              Today
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  closeDropdown();
                }}
                className="luxury-datepicker-clear-btn"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
