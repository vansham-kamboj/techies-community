import { EventForm } from "@/components/events/event-form";
import { EventService } from "@/lib/services/event.service";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { redirect, notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import Link from "next/link";

export default async function EditEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const userId = await getAuthenticatedUserId();
  
  if (!userId) {
    redirect("/login");
  }

  const { eventId } = await params;
  const event = await EventService.getEventById(eventId);

  if (!event) {
    notFound();
  }

  const isOrganizer = await EventService.isEventOrganizer(eventId, userId);
  if (!isOrganizer) {
    redirect("/events");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 bg-[--background] text-white pt-28 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href={`/events/${eventId}/dashboard`} className="text-white/50 hover:text-white transition-colors text-sm rise">
            ← Back to Dashboard
          </Link>

          <div className="mt-8 mb-10 rise" style={{ "--rise-delay": "100ms" } as any}>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-3">
              Edit <em>Event</em>
            </h1>
            <p className="text-white/50">Update details for {event.title}</p>
          </div>

          <div className="rise" style={{ "--rise-delay": "200ms" } as any}>
            <EventForm initialData={event as any} isEdit={true} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
