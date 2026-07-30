import { EventService } from "@/lib/services/event.service";
import { SeriesService } from "@/lib/services/series.service";
import { EventsHeader } from "@/components/events/events-header";
import { EventsContent } from "@/components/events/events-content";
import { SiteFooter } from "@/components/site-footer";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";

export default async function EventsPage() {
  const events = await EventService.getAllEvents();
  const seriesList = await SeriesService.getAllSeries();
  
  const userId = await getAuthenticatedUserId();
  const manageMode = !!userId;
  const userOrganizedEventIds = userId ? await EventService.getUserOrganizedEventIds(userId) : [];
  
  const userOrganizedSeriesIds = userId 
    ? seriesList.filter(s => s.organizerId === userId).map(s => s.id) 
    : [];

  const displayEvents = events.filter(e => {
    const isOrganizer = userOrganizedEventIds.includes(e.id);
    return isOrganizer || e.status === "published" || e.status === "registration_open";
  });
  
  const displaySeries = seriesList.filter(s => {
    const isOrganizer = userOrganizedSeriesIds.includes(s.id);
    return isOrganizer || s.status === "published";
  });

  const now = new Date().getTime();
  const sortedEvents = displayEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const upcomingEvents = sortedEvents.filter(e => new Date(e.date).getTime() >= now && e.status !== 'completed');
  const pastEvents = sortedEvents.filter(e => new Date(e.date).getTime() < now || e.status === 'completed');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <EventsHeader showCreate={manageMode} />
      <main className="flex-1 bg-background text-foreground pt-28 pb-16 px-6 relative overflow-hidden">
        {/* Little gradient circle in bg */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary rounded-full blur-[100px] opacity-20 pointer-events-none" />
        
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Page Header */}
          <div className="mb-10 rise">
            <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-4 block">Techies Experiences</span>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground">
              Community <em className="text-primary">Events</em>
            </h1>
          </div>

          <EventsContent
            upcomingEvents={upcomingEvents as any}
            pastEvents={pastEvents as any}
            seriesList={displaySeries as any}
            organizedEventIds={userOrganizedEventIds}
            organizedSeriesIds={userOrganizedSeriesIds}
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
