"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Layers, Eye, Settings } from "lucide-react";

export default function DashboardSeriesPage() {
  const [series, setSeries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSeries() {
      try {
        const res = await fetch("/api/series");
        if (res.ok) {
          const data = await res.json();
          setSeries(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSeries();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-3 block">Manage</span>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground">
            Your <em>Series</em>
          </h1>
        </div>
        <Link href="/series/create" className="press btn-primary text-sm bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-[12px] font-medium transition-colors">
          + Create Series
        </Link>
      </div>

      {loading ? (
        <div className="text-foreground/50 text-center py-16">Loading series...</div>
      ) : series.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-border rounded-[24px]">
          <p className="text-foreground/50 text-lg">No series yet.</p>
          <p className="text-foreground/30 text-sm mt-2">Group your events into a series for better organization.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {series.map((s: any) => (
            <div key={s.id} className="liquid-glass p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0 relative z-10">
                <div className="w-12 h-12 rounded-[10px] overflow-hidden shrink-0 bg-card flex items-center justify-center">
                  <Layers size={18} className="text-primary opacity-50" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-foreground font-medium text-sm truncate">{s.title}</h3>
                  <p className="text-foreground/40 text-xs mt-0.5">/{s.slug}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 relative z-10">
                <Link href={`/series/${s.slug}`} className="press p-2 rounded-[8px] bg-foreground/5 hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors" title="View">
                  <Eye size={16} />
                </Link>
                <Link href={`/series/${s.slug}/dashboard`} className="press p-2 rounded-[8px] bg-foreground/5 hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors" title="Dashboard">
                  <Settings size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
