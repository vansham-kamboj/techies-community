"use client";

import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  required?: boolean;
}

export function DatePicker({ value, onChange, required }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value ? new Date(value + "T00:00:00") : new Date());
  const ref = useRef<HTMLDivElement>(null);

  const selected = value ? new Date(value + "T00:00:00") : null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const renderDays = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows: React.ReactNode[] = [];
    let day = startDate;

    while (day <= endDate) {
      const days: React.ReactNode[] = [];
      for (let i = 0; i < 7; i++) {
        const d = day;
        const inMonth = isSameMonth(d, monthStart);
        const isSelected = selected && isSameDay(d, selected);
        const today = isToday(d);

        days.push(
          <button
            key={d.toISOString()}
            type="button"
            onClick={() => {
              onChange(format(d, "yyyy-MM-dd"));
              setOpen(false);
            }}
            className={`press w-9 h-9 rounded-lg text-sm font-medium transition-all flex items-center justify-center ${
              isSelected
                ? "bg-[#5ed29c] text-black"
                : today
                ? "bg-white/10 text-white"
                : inMonth
                ? "text-white/70 hover:bg-white/[0.06]"
                : "text-white/20"
            }`}
          >
            {format(d, "d")}
          </button>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toISOString()} className="grid grid-cols-7 gap-1">
          {days}
        </div>
      );
    }
    return rows;
  };

  return (
    <div ref={ref} className="relative">
      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none z-10" size={16} />
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-[#5ed29c]/50 transition-colors text-left text-[15px]"
      >
        {selected ? format(selected, "MMM d, yyyy") : <span className="text-white/20">Select date</span>}
      </button>
      {required && <input type="text" required value={value} onChange={() => {}} className="sr-only" tabIndex={-1} />}

      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 w-[300px] p-4 liquid-glass bg-[#0a0d0c]/95 rounded-[16px] shadow-2xl border border-white/10">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-4 relative z-10">
            <button type="button" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="press w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/10 flex items-center justify-center text-white/70 transition-colors">
              <ChevronLeft size={16} />
            </button>
            <span className="text-white font-medium text-sm">{format(currentMonth, "MMMM yyyy")}</span>
            <button type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="press w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/10 flex items-center justify-center text-white/70 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1 relative z-10">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
              <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-white/30 py-1">{d}</div>
            ))}
          </div>

          {/* Day grid */}
          <div className="space-y-1 relative z-10">{renderDays()}</div>
        </div>
      )}
    </div>
  );
}
