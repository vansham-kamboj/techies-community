import { notFound } from "next/navigation";
import { SeriesService } from "@/lib/services/series.service";
import Link from "next/link";
import { Calendar, Users, MapPin, ArrowRight, ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { seriesRegistrations, students } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { SeriesRegistrationButton } from "@/components/series/series-registration-button";
import { EventsHeader } from "@/components/events/events-header";
import { SiteFooter } from "@/components/site-footer";

export default async function SeriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const series = await SeriesService.getSeriesBySlug(slug);

  if (!series) {
    notFound();
  }

  const userId = await getAuthenticatedUserId();
  let isLoggedIn = !!userId;
  let hasTechpass = false;
  let isRegistered = false;
  const isOrganizer = userId === series.organizerId;

  if (userId) {
    const userProfile = await db.select().from(students).where(eq(students.userId, userId));
    if (userProfile.length > 0) {
      hasTechpass = true;
      const reg = await db.select().from(seriesRegistrations)
        .where(and(eq(seriesRegistrations.seriesId, series.id), eq(seriesRegistrations.userId, userId)));
      if (reg.length > 0) {
        isRegistered = true;
      }
    }
  }

  const events = await SeriesService.getSeriesEvents(series.id);
  const totalRegs = await db.select().from(seriesRegistrations).where(eq(seriesRegistrations.seriesId, series.id));

  let themePattern = series.theme || "default";
  let themeColor: string | null = null;
  
  try {
    if (series.theme && series.theme.startsWith("{")) {
      const parsed = JSON.parse(series.theme);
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
    <div className="flex flex-col min-h-screen bg-background" style={themeStyles}>
      <EventsHeader showCreate={isOrganizer} />
      
      <main className="flex-1 text-foreground pt-28 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          
          <Link href="/events" className="inline-flex items-center gap-2 text-foreground/40 hover:text-foreground transition-colors mb-8 text-sm">
            <ArrowLeft size={16} /> Back to Events
          </Link>

          {/* Hero Section */}
          <div className="flex flex-col md:flex-row gap-8 mb-16">
            <div className="w-full md:w-1/3 aspect-square rounded-[24px] overflow-hidden shrink-0 relative bg-foreground/5 border border-border flex items-center justify-center">
              <img src="https://res.cloudinary.com/xq3jijmq/image/upload/f_auto,q_auto/Ai_Agent_lab_series_Launch_dp6bza" alt={series.title} className="w-full h-full object-cover" />
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-4 block">
                Event Series
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-medium tracking-tight text-foreground mb-6">
                {series.title}
              </h1>
              <p className="text-foreground/60 text-lg leading-relaxed max-w-2xl mb-8">
                {series.description || "Join this series to gain comprehensive knowledge across multiple curated sessions."}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <SeriesRegistrationButton 
                  slug={series.slug} 
                  isLoggedIn={isLoggedIn} 
                  hasTechpass={hasTechpass} 
                  isRegistered={isRegistered} 
                />
                
                {isOrganizer && (
                  <Link href={`/series/${series.slug}/dashboard`} className="press px-6 py-3 bg-foreground/5 hover:bg-foreground/10 text-foreground font-semibold rounded-[12px] transition-colors border border-border text-center">
                    Manage Series
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-6 text-sm text-foreground/40">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-primary" /> {totalRegs.length} Enrolled
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-primary" /> {events.length} Sessions
                </div>
              </div>
            </div>
          </div>

          {/* Sessions Timeline */}
          <div>
            <h2 className="font-heading text-2xl text-foreground mb-8 border-b border-border pb-4">
              Series Schedule
            </h2>

            <div className="relative border-l border-border ml-4 space-y-8 pb-8">
              {events.length === 0 ? (
                <div className="pl-8 text-foreground/40">No sessions scheduled yet.</div>
              ) : (
                events.map((event, index) => (
                  <div key={event.id} className="relative pl-10 group">
                    {/* Timeline Dot */}
                    <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-background border-2 border-primary group-hover:bg-primary transition-colors duration-300 shadow-[0_0_15px_rgba(118,171,174,0.3)]" />
                    
                    <div className="liquid-glass p-6 rounded-[20px] transition-colors hover:bg-foreground/5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                          <div className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">
                            Session {index + 1} • {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                          <h3 className="text-xl font-medium text-foreground mb-2">{event.title}</h3>
                          <p className="text-foreground/50 text-sm line-clamp-2 max-w-xl mb-4">
                            {event.description || "No description provided."}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-foreground/40">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={14} /> {event.time}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <MapPin size={14} /> {event.eventType === 'online' ? 'Online' : event.venue || 'TBA'}
                            </div>
                          </div>
                        </div>
                        
                        <Link 
                          href={`/events/${event.id}`}
                          className="shrink-0 mt-4 md:mt-0 inline-flex items-center justify-center rounded-[10px] border border-border bg-foreground/5 px-4 py-2 text-sm font-medium hover:bg-foreground/10 transition-colors group/btn"
                        >
                          View Details <ArrowRight size={16} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </main>
      
      <SiteFooter />
    </div>
  );
}
