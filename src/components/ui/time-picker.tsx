"use client";

import { useState, useRef, useEffect } from "react";
import { Clock } from "lucide-react";

interface TimePickerProps {
  value: string; // HH:mm (24h format)
  onChange: (value: string) => void;
  required?: boolean;
}

export function TimePicker({ value, onChange, required }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Parse value
  const [hour, minute] = value ? value.split(":").map(Number) : [9, 0];
  const is12h = hour >= 12;
  const display12h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const formatDisplay = () => {
    if (!value) return null;
    const ampm = is12h ? "PM" : "AM";
    return `${display12h}:${minute.toString().padStart(2, "0")} ${ampm}`;
  };

  const setTime = (h: number, m: number) => {
    onChange(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`);
  };

  const hours12 = Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const handleHourClick = (h12: number) => {
    const h24 = is12h ? (h12 === 12 ? 12 : h12 + 12) : (h12 === 12 ? 0 : h12);
    setTime(h24, minute);
  };

  const handleMinuteClick = (m: number) => {
    setTime(hour, m);
  };

  const toggleAmPm = () => {
    const newHour = is12h ? hour - 12 : hour + 12;
    setTime(Math.max(0, Math.min(23, newHour)), minute);
  };

  return (
    <div ref={ref} className="relative">
      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none z-10" size={16} />
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-[#5ed29c]/50 transition-colors text-left text-[15px]"
      >
        {value ? formatDisplay() : <span className="text-white/20">Select time</span>}
      </button>
      {required && <input type="text" required value={value} onChange={() => {}} className="sr-only" tabIndex={-1} />}

      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 w-[280px] p-4 liquid-glass bg-[#0a0d0c]/95 rounded-[16px] shadow-2xl border border-white/10">
          <div className="flex gap-3 relative z-10">
            {/* Hours */}
            <div className="flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/30 mb-2 text-center">Hour</div>
              <div className="grid grid-cols-4 gap-1 max-h-[180px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {hours12.map(h => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleHourClick(h)}
                    className={`press w-full py-2 rounded-lg text-sm font-medium transition-all ${
                      display12h === h ? "bg-[#5ed29c] text-black" : "text-white/70 hover:bg-white/[0.06]"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* Minutes */}
            <div className="flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/30 mb-2 text-center">Min</div>
              <div className="grid grid-cols-3 gap-1 max-h-[180px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {minutes.map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMinuteClick(m)}
                    className={`press w-full py-2 rounded-lg text-sm font-medium transition-all ${
                      minute === m ? "bg-[#5ed29c] text-black" : "text-white/70 hover:bg-white/[0.06]"
                    }`}
                  >
                    {m.toString().padStart(2, "0")}
                  </button>
                ))}
              </div>
            </div>

            {/* AM/PM */}
            <div className="w-14 shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/30 mb-2 text-center">&nbsp;</div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => { if (is12h) toggleAmPm(); }}
                  className={`press w-full py-2 rounded-lg text-sm font-medium transition-all ${
                    !is12h ? "bg-[#5ed29c] text-black" : "text-white/70 hover:bg-white/[0.06]"
                  }`}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => { if (!is12h) toggleAmPm(); }}
                  className={`press w-full py-2 rounded-lg text-sm font-medium transition-all ${
                    is12h ? "bg-[#5ed29c] text-black" : "text-white/70 hover:bg-white/[0.06]"
                  }`}
                >
                  PM
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
