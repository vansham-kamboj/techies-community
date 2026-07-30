import { RegistrationButton } from "@/components/events/registration-button";
import { db } from "@/lib/db";
import { students, eventRegistrations, eventAttendance } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { EventService } from "@/lib/services/event.service";
import { SeriesService } from "@/lib/services/series.service";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Calendar, Clock, MapPin, Users, Layers, ArrowRight, QrCode } from "lucide-react";

export default async function EventDetailsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = await EventService.getEventDetails(eventId);

  if (!event) {
    notFound();
  }

  let seriesEvents: any[] = [];
  let currentEventIndex = -1;
  if (event.series) {
    seriesEvents = await SeriesService.getSeriesEvents(event.series.id);
    currentEventIndex = seriesEvents.findIndex(e => e.id === event.id);
  }

  const userId = await getAuthenticatedUserId();
  let registrationStatus = null;
  let hasTechpass = false;
  let isOrganizer = false;

  if (userId) {
    const userProfile = await db.select().from(students).where(eq(students.userId, userId));
    if (userProfile.length > 0) {
      hasTechpass = true;
      const existingRegistration = await db.select().from(eventRegistrations)
        .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
      if (existingRegistration.length > 0) {
        registrationStatus = existingRegistration[0].status;
        if (registrationStatus === 'approved') {
          const attendance = await db.select().from(eventAttendance).where(eq(eventAttendance.registrationId, existingRegistration[0].id));
          if (attendance.length > 0) {
            registrationStatus = 'checked_in';
          }
        }
      }
    }
    isOrganizer = event.organizers.some((org: any) => org.userId === userId);
  }

  const dateObj = new Date(event.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  let themePattern = event.theme || "default";
  let themeColor: string | null = null;
  
  try {
    if (event.theme && event.theme.startsWith("{")) {
      const parsed = JSON.parse(event.theme);
      themePattern = parsed.pattern || "default";
      themeColor = parsed.color || null;
    }
  } catch {
    // ignore
  }

  let themeStyles: React.CSSProperties = {};
  if (themePattern === "light") {
    themeStyles = {
      "--background": "#FAFAFA",
      "--foreground": "#1A1A1A",
      "--card": "#FFFFFF",
      "--border": "#E5E7EB",
      "--primary": themeColor || "#D946EF",
      "--primary-foreground": "#FFFFFF",
    } as React.CSSProperties;
  } else if (themePattern === "grid") {
    themeStyles = {
      "--background": "transparent",
      ...(themeColor ? { "--primary": themeColor } : {}),
      backgroundImage: "linear-gradient(color-mix(in srgb, var(--foreground) 3%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--foreground) 3%, transparent) 1px, transparent 1px)",
      backgroundSize: "40px 40px",
    } as React.CSSProperties;
  } else if (themePattern === "glow") {
    themeStyles = {
      "--background": "transparent",
      "--primary": themeColor || "#F97316",
      "--primary-foreground": "#FFFFFF",
      backgroundColor: "#050505",
      backgroundImage: `radial-gradient(circle at 50% 0%, color-mix(in srgb, ${themeColor || '#F97316'} 15%, transparent) 0%, transparent 60%), radial-gradient(circle at 80% 80%, color-mix(in srgb, ${themeColor || '#EA580C'} 12%, transparent) 0%, transparent 50%)`,
    } as React.CSSProperties;
  } else if (themeColor) {
    // For default pattern with custom color
    themeStyles = {
      "--primary": themeColor
    } as React.CSSProperties;
  }

  return (
    <div className="flex flex-col min-h-screen" style={themeStyles}>
      <SiteHeader />
      <main className="flex-1 bg-background text-foreground pt-28 pb-16 px-6 relative transition-colors duration-500">
        <div className="max-w-4xl mx-auto">
          {/* Breadcrumb + Organizer Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 rise">
            <Link href="/events" className="text-foreground/50 hover:text-foreground transition-colors text-sm">
              ← Back to Events
            </Link>
            {isOrganizer && (
              <Link href={`/events/${eventId}/dashboard`} className="press btn-primary text-sm">
                Open Dashboard
              </Link>
            )}
          </div>

          {/* Event Hero — 1:1 Image + Info */}
          <div className="flex flex-col md:flex-row gap-8 mb-12 rise" style={{ "--rise-delay": "100ms" } as any}>
            {/* 1:1 Image */}
            <div className="w-full md:w-72 shrink-0 aspect-square rounded-[24px] overflow-hidden">
              <img src="https://res.cloudinary.com/xq3jijmq/image/upload/f_auto,q_auto/Ai_Agent_lab_series_Launch_dp6bza" alt={event.title} className="w-full h-full object-cover" />
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-between min-w-0">
              <div>
                {event.series && (
                  <Link href={`/series/${event.series.slug}`} className="group inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-xl text-sm font-bold mb-4 hover:bg-primary/20 transition-all">
                    <Layers size={16} /> Part of {event.series.title} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                )}
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                    {event.eventType}
                  </span>
                  <span className="bg-foreground/5 text-foreground/70 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                    {event.status.replace('_', ' ')}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-4">
                  {event.title}
                </h1>
              </div>

              {/* Registration CTA */}
              <div className="hidden md:block">
                {event.status === "registration_open" || event.status === "published" ? (
                  <RegistrationButton
                    eventId={eventId}
                    isLoggedIn={!!userId}
                    hasTechpass={hasTechpass}
                    registrationStatus={registrationStatus}
                  />
                ) : (
                  <div className="px-6 py-3 rounded-[16px] bg-foreground/5 text-foreground/50 text-sm font-medium border border-border text-center w-fit">
                    Registrations {event.status === 'completed' ? 'Closed' : 'Not Open Yet'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 rise" style={{ "--rise-delay": "200ms" } as any}>
            {/* Main Content */}
            <div className="md:col-span-2 space-y-10">
              <div>
                <span className="font-display text-[11px] uppercase tracking-[0.2em] text-primary opacity-80 mb-4 block">About the Event</span>
                <div 
                  className="rich-text-content text-lg leading-relaxed text-foreground/80 space-y-4"
                  dangerouslySetInnerHTML={{ __html: event.description || "<p>No description provided.</p>" }}
                />
              </div>

              {event.series && seriesEvents.length > 0 && (
                <div className="pt-10 border-t border-border">
                  <h3 className="text-2xl font-medium mb-6">Series Timeline</h3>
                  <div className="space-y-3">
                    {seriesEvents.map((se, idx) => (
                      <Link key={se.id} href={`/events/${se.id}`} className={`block p-4 rounded-xl border transition-colors ${se.id === event.id ? 'bg-primary/10 border-primary/30' : 'bg-foreground/5 border-border hover:bg-foreground/10'}`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold uppercase tracking-wider mb-1 text-foreground/50">Session {idx + 1}</div>
                            <div className={`font-medium ${se.id === event.id ? 'text-primary' : 'text-foreground'}`}>{se.title}</div>
                          </div>
                          {se.id === event.id ? (
                            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded font-bold">Current</span>
                          ) : idx < currentEventIndex ? (
                            <span className="text-xs bg-foreground/10 text-foreground/50 px-2 py-1 rounded font-bold">Past</span>
                          ) : (
                            <span className="text-xs bg-foreground/10 text-foreground/70 px-2 py-1 rounded font-bold">Upcoming</span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar — Liquid Glass */}
            <div className="space-y-6">
              <div className="liquid-glass p-6 space-y-5">
                <div>
                  <span className="text-foreground/40 text-xs uppercase tracking-wider font-semibold block mb-1">Date</span>
                  <div className="flex items-center gap-2 text-foreground relative z-10">
                    <Calendar size={16} className="text-primary" />
                    {formattedDate}
                  </div>
                </div>

                <div>
                  <span className="text-foreground/40 text-xs uppercase tracking-wider font-semibold block mb-1">Time</span>
                  <div className="flex items-center gap-2 text-foreground relative z-10">
                    <Clock size={16} className="text-primary" />
                    {event.time}
                  </div>
                </div>

                {event.eventType === 'online' ? (
                  <div>
                    <span className="text-foreground/40 text-xs uppercase tracking-wider font-semibold block mb-1">Meeting Link</span>
                    <div className="relative z-10">
                      {showMeetingLink ? (
                        <a href={event.meetingLink as string} target="_blank" rel="noreferrer" className="press inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold px-4 py-2.5 rounded-xl mt-2 w-full text-center">
                          Join Meeting
                        </a>
                      ) : (
                        <div className="bg-foreground/5 text-foreground/50 p-4 rounded-xl text-[13px] mt-2 border border-border text-center">
                          {isOrganizer || registrationStatus === 'approved' || registrationStatus === 'checked_in' 
                            ? "The meeting link will appear here 10 minutes before the event starts." 
                            : "Register and get approved to access the meeting link."}
                        </div>
                      )}
                    </div>
                  </div>
                ) : event.venue && (
                  <div>
                    <span className="text-foreground/40 text-xs uppercase tracking-wider font-semibold block mb-1">Location</span>
                    <div className="flex items-center gap-2 text-foreground relative z-10">
                      <MapPin size={16} className="text-primary" />
                      {event.venue}
                    </div>
                    {event.googleMapsUrl && (
                      <a href={event.googleMapsUrl} target="_blank" rel="noreferrer" className="text-primary text-sm hover:underline mt-2 inline-block ml-6 relative z-10">
                        View on Map
                      </a>
                    )}
                  </div>
                )}

                {event.capacity && (
                  <div>
                    <span className="text-foreground/40 text-xs uppercase tracking-wider font-semibold block mb-1">Capacity</span>
                    <div className="flex items-center gap-2 text-foreground relative z-10">
                      <Users size={16} className="text-primary" />
                      {event.capacity} Attendees
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Fixed Action Bar */}
      <div className="md:hidden fixed bottom-6 right-6 z-50 flex flex-col gap-3 items-end">
        {isOrganizer && (
          <Link href={`/events/${eventId}/scan`} className="cursor-pointer press flex items-center justify-center bg-primary text-primary-foreground p-0 w-14 h-14 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-primary-foreground/10 hover:bg-primary/90 transition-colors">
            <QrCode size={24} />
          </Link>
        )}
        
        {(!isOrganizer && (event.status === "registration_open" || event.status === "published")) && (
          <RegistrationButton
            eventId={eventId}
            isLoggedIn={!!userId}
            hasTechpass={hasTechpass}
            registrationStatus={registrationStatus}
            iconOnly={true}
          />
        )}
      </div>

      <SiteFooter />
      
      <style dangerouslySetInnerHTML={{__html: `
        .rich-text-content p { margin-bottom: 1em; }
        .rich-text-content h1 { font-size: 2em; font-weight: bold; margin-top: 1em; margin-bottom: 0.5em; color: rgb(var(--foreground-rgb)); }
        .rich-text-content h2 { font-size: 1.5em; font-weight: bold; margin-top: 1em; margin-bottom: 0.5em; color: rgb(var(--foreground-rgb)); }
        .rich-text-content h3 { font-size: 1.17em; font-weight: bold; margin-top: 1em; margin-bottom: 0.5em; color: rgb(var(--foreground-rgb)); }
        .rich-text-content ul { list-style-type: disc; padding-left: 2em; margin-bottom: 1em; }
        .rich-text-content ol { list-style-type: decimal; padding-left: 2em; margin-bottom: 1em; }
        .rich-text-content a { color: var(--primary); text-decoration: none; }
        .rich-text-content a:hover { text-decoration: underline; }
        .rich-text-content blockquote { border-left: 4px solid var(--border); padding-left: 1em; color: rgba(var(--foreground-rgb), 0.6); }
      `}} />
    </div>
  );
}
