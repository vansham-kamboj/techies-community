"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Users, Eye, Settings } from "lucide-react";

export default function DashboardEventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          setEvents(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-3 block">Manage</span>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground">
            Your <em>Events</em>
          </h1>
        </div>
        <Link href="/events/create" className="press btn-primary text-sm bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-[12px] font-medium transition-colors">
          + Create Event
        </Link>
      </div>

      {loading ? (
        <div className="text-foreground/50 text-center py-16">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-border rounded-[24px]">
          <p className="text-foreground/50 text-lg">No events yet.</p>
          <p className="text-foreground/30 text-sm mt-2">Create your first event to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event: any) => (
            <div key={event.id} className="liquid-glass p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0 relative z-10">
                {/* Mini image */}
                <div className="w-12 h-12 rounded-[10px] overflow-hidden shrink-0 bg-foreground/5">
                  {event.bannerUrl ? (
                    <img src={event.bannerUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-card">
                      <span className="text-primary text-sm font-bold opacity-30">{event.title?.[0]}</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-foreground font-medium text-sm truncate">{event.title}</h3>
                  <div className="flex items-center gap-3 text-foreground/40 text-xs mt-0.5">
                    <span className="flex items-center gap-1"><Calendar size={11} /> {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${event.status === 'registration_open' || event.status === 'published' ? 'bg-primary/10 text-primary' : 'bg-foreground/5 text-foreground/40'}`}>
                      {event.status?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 relative z-10">
                <Link href={`/events/${event.id}`} className="press p-2 rounded-[8px] bg-foreground/5 hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors" title="View">
                  <Eye size={16} />
                </Link>
                <Link href={`/events/${event.id}/dashboard`} className="press p-2 rounded-[8px] bg-foreground/5 hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors" title="Manage">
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
