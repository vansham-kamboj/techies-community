"use client";

import Link from "next/link";
import { Calendar, Clock, MapPin } from "lucide-react";
import { Event } from "@/lib/types/events";

interface EventCardProps {
  event: Event;
  manageMode?: boolean;
}

export function EventCard({ event, manageMode = false }: EventCardProps) {
  const dateObj = new Date(event.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const cleanDescription = (event.description || "").replace(/<[^>]*>?/gm, '');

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
        <img src="https://res.cloudinary.com/xq3jijmq/image/upload/f_auto,q_auto/Ai_Agent_lab_series_Launch_dp6bza" alt={event.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          {event.status === 'published' || event.status === 'registration_open' ? (
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">Live</span>
          ) : (
            <span className="bg-background/80 backdrop-blur-md text-foreground px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">{event.status.replace('_', ' ')}</span>
          )}
        </div>
      </div>

      {/* Content — Right Side */}
      <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="text-lg font-medium text-foreground tracking-tight mb-1.5 line-clamp-1">{event.title}</h3>
          <p className="text-foreground/50 text-[13px] line-clamp-2 mb-3">
            {cleanDescription || "Join us for this exciting event!"}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-foreground/40">
            <div className="flex items-center gap-1.5">
              <Calendar size={12} className="text-primary" /> {formattedDate}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-primary" /> {event.time}
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin size={12} className="text-primary" /> <span className="truncate max-w-[120px]">{event.venue || "TBA"}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4">
          {manageMode ? (
            <div className="flex gap-2">
              <Link href={`/events/${event.id}/dashboard`} className="press text-center bg-background hover:bg-background/80 text-foreground font-medium py-2 px-4 rounded-[10px] transition-colors shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] text-xs">
                Manage
              </Link>
              <Link href={`/events/${event.id}`} className="press text-center bg-transparent border border-primary/50 hover:bg-primary/10 text-primary font-medium py-2 px-4 rounded-[10px] transition-colors text-xs">
                Details
              </Link>
            </div>
          ) : (
            <Link href={`/events/${event.id}`} className="press inline-block text-center bg-primary hover:bg-primary/80 text-primary-foreground font-semibold py-2 px-5 rounded-[10px] transition-colors text-sm">
              RSVP
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
