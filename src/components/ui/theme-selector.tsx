"use client";

import React, { useState, useEffect } from "react";
import { Check } from "lucide-react";

export type ThemeConfig = {
  pattern: "default" | "light" | "grid" | "glow";
  color: string;
};

interface ThemeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const PRESET_COLORS = [
  "#76ABAE", // Default Teal
  "#F97316", // Orange
  "#D946EF", // Fuchsia/Pink
  "#3B82F6", // Blue
  "#10B981", // Emerald
  "#8B5CF6", // Violet
  "#F43F5E", // Rose
  "#EAB308", // Yellow
];

const PATTERNS = [
  { id: "default", name: "Dark Professional", bg: "#141920", preview: "" },
  { id: "light", name: "Light Minimalist", bg: "#FAFAFA", preview: "" },
  { id: "grid", name: "Grid Pattern", bg: "#141920", preview: "linear-gradient(rgba(238,238,238,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(238,238,238,0.1) 1px, transparent 1px)" },
  { id: "glow", name: "Neon Glow", bg: "#050505", preview: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.15) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)" },
] as const;

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  const [config, setConfig] = useState<ThemeConfig>(() => {
    try {
      if (value.startsWith("{")) {
        return JSON.parse(value) as ThemeConfig;
      }
      return { pattern: (value || "default") as any, color: "#76ABAE" };
    } catch {
      return { pattern: "default", color: "#76ABAE" };
    }
  });

  // Whenever internal config changes, stringify and emit
  useEffect(() => {
    const stringified = JSON.stringify(config);
    if (stringified !== value) {
      onChange(stringified);
    }
  }, [config]);

  // Update internal if external value changes (e.g. from parent initial load)
  useEffect(() => {
    try {
      if (value.startsWith("{")) {
        const parsed = JSON.parse(value);
        if (parsed.pattern !== config.pattern || parsed.color !== config.color) {
          setConfig(parsed);
        }
      } else if (value !== config.pattern && ["default", "light", "grid", "glow"].includes(value)) {
        setConfig(prev => ({ ...prev, pattern: value as any }));
      }
    } catch {
      // ignore
    }
  }, [value]);

  return (
    <div className="space-y-6">
      {/* Pattern Selection */}
      <div>
        <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-3">
          Page Pattern
        </label>
        <div className="grid grid-cols-2 gap-3">
          {PATTERNS.map((p) => {
            const isSelected = config.pattern === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setConfig(prev => ({ ...prev, pattern: p.id }))}
                className={`relative flex flex-col items-center text-left rounded-[16px] border ${isSelected ? "border-primary bg-primary/5" : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"} overflow-hidden transition-colors h-24`}
              >
                <div 
                  className="w-full flex-1 w-full"
                  style={{
                    backgroundColor: p.bg,
                    backgroundImage: p.preview,
                    backgroundSize: p.id === "grid" ? "10px 10px" : "auto",
                  }}
                />
                <div className="w-full p-2 text-[11px] font-medium text-center border-t border-white/5 bg-background text-foreground z-10 relative">
                  {p.name}
                </div>
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-lg">
                    <Check size={12} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Selection */}
      <div>
        <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-3">
          Primary Accent Color
        </label>
        <div className="flex flex-wrap gap-3">
          {PRESET_COLORS.map((color) => {
            const isSelected = config.color.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                onClick={() => setConfig(prev => ({ ...prev, color }))}
                className="relative w-10 h-10 rounded-full transition-transform hover:scale-110 active:scale-95 shadow-sm border border-white/10"
                style={{ backgroundColor: color }}
              >
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center text-white mix-blend-difference drop-shadow-md">
                    <Check size={16} strokeWidth={3} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
