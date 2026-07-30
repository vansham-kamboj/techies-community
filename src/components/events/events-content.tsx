"use client";

import { useState } from "react";
import { EventCard } from "@/components/events/event-card";
import { Event } from "@/lib/types/events";

import { SeriesCard } from "@/components/series/series-card";
import { EventSeries } from "@/lib/types/events";

interface EventsContentProps {
  upcomingEvents: Event[];
  pastEvents: Event[];
  seriesList: EventSeries[];
  organizedEventIds: string[];
  organizedSeriesIds: string[];
}

export function EventsContent({ upcomingEvents, pastEvents, seriesList, organizedEventIds, organizedSeriesIds }: EventsContentProps) {
  const [tab, setTab] = useState<"upcoming" | "past" | "series">("upcoming");
  const events = tab === "upcoming" ? upcomingEvents : pastEvents;

  return (
    <div className="rise" style={{ "--rise-delay": "100ms" } as any}>
      {/* Toggle */}
      <div className="flex items-center gap-1 p-1 bg-card border border-border rounded-[14px] w-fit mb-10">
        <button
          onClick={() => setTab("upcoming")}
          className={`press px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${
            tab === "upcoming"
              ? "bg-primary text-primary-foreground"
              : "text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setTab("past")}
          className={`press px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${
            tab === "past"
              ? "bg-primary text-primary-foreground"
              : "text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          Past
        </button>
        <button
          onClick={() => setTab("series")}
          className={`press px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${
            tab === "series"
              ? "bg-primary text-primary-foreground"
              : "text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          Series
        </button>
      </div>

      {/* Grid */}
      {tab === "series" ? (
        seriesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {seriesList.map(series => (
              <SeriesCard
                key={series.id}
                series={series}
                manageMode={organizedSeriesIds.includes(series.id)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center border border-dashed border-border rounded-[24px]">
            <p className="text-foreground/50 text-lg">No series available right now.</p>
            <p className="text-foreground/30 text-sm mt-2">Check back later for curated session collections.</p>
          </div>
        )
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map(event => (
            <EventCard
              key={event.id}
              event={event}
              manageMode={organizedEventIds.includes(event.id)}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center border border-dashed border-border rounded-[24px]">
          <p className="text-foreground/50 text-lg">
            {tab === "upcoming" ? "No upcoming events right now." : "No past events yet."}
          </p>
          <p className="text-foreground/30 text-sm mt-2">
            {tab === "upcoming" ? "Check back later for new experiences." : "Events will appear here once they conclude."}
          </p>
        </div>
      )}
    </div>
  );
}
