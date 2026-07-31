import { EventForm } from "@/components/events/event-form";
import { EventService } from "@/lib/services/event.service";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { redirect, notFound } from "next/navigation";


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
    <div className="pt-4 max-w-3xl mx-auto">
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
  );
}
