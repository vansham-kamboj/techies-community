"use client";

import Link from "next/link";
import { Calendar, Users } from "lucide-react";
import { EventSeries } from "@/lib/types/events";

interface SeriesCardProps {
  series: EventSeries;
  manageMode?: boolean;
}

export function SeriesCard({ series, manageMode = false }: SeriesCardProps) {
  const dateObj = new Date(series.createdAt);
  const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const cleanDescription = (series.description || "").replace(/<[^>]*>?/gm, '');

  const handleSpotlight = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--x', `${e.clientX - rect.left}px`);
    target.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleSpotlight}
      className="spotlight-card group relative bg-card border border-white/[0.05] rounded-[22.4px] overflow-hidden flex flex-row transition-transform hover:-translate-y-1"
    >
      {/* 1:1 Image — Left Side */}
      <div className="w-32 md:w-40 shrink-0 aspect-square relative overflow-hidden">
        <img src="https://res.cloudinary.com/xq3jijmq/image/upload/f_auto,q_auto/Ai_Agent_lab_series_Launch_dp6bza" alt={series.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          {series.status === 'published' ? (
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">Live</span>
          ) : (
            <span className="bg-background/80 backdrop-blur-md text-foreground px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">{series.status}</span>
          )}
        </div>
      </div>

      {/* Content — Right Side */}
      <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-display text-[9px] uppercase tracking-[0.24em] text-primary opacity-80">Series</span>
          </div>
          <h3 className="text-lg font-medium text-foreground tracking-tight mb-1.5 line-clamp-1">{series.title}</h3>
          <p className="text-foreground/50 text-[13px] line-clamp-2 mb-3">
            {cleanDescription || "Join this series to gain comprehensive knowledge across multiple curated sessions."}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-foreground/40">
            <div className="flex items-center gap-1.5">
              <Calendar size={12} className="text-primary" /> Starts: {formattedDate}
            </div>
            {/* Future: could fetch session counts dynamically here */}
            <div className="flex items-center gap-1.5">
              <Users size={12} className="text-primary" /> Multi-session
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4">
          {manageMode ? (
            <div className="flex gap-2">
              <Link href={`/series/${series.slug}/dashboard`} className="press text-center bg-background hover:bg-background/80 text-foreground font-medium py-2 px-4 rounded-[10px] transition-colors shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] text-xs">
                Manage
              </Link>
              <Link href={`/series/${series.slug}`} className="press text-center bg-transparent border border-primary/50 hover:bg-primary/10 text-primary font-medium py-2 px-4 rounded-[10px] transition-colors text-xs">
                Details
              </Link>
            </div>
          ) : (
            <Link href={`/series/${series.slug}`} className="press inline-block text-center bg-primary hover:bg-primary/80 text-primary-foreground font-semibold py-2 px-5 rounded-[10px] transition-colors text-sm">
              View Series
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
