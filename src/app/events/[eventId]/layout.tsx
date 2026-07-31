import { EventService } from "@/lib/services/event.service";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { eventRegistrations, eventAttendance } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { EventTabs } from "@/components/events/event-tabs";
import { SiteFooter } from "@/components/site-footer";
import { ReactNode } from "react";

export default async function EventLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const userId = await getAuthenticatedUserId();

  let isOrganizer = false;
  let hasAttended = false;

  if (userId) {
    isOrganizer = await EventService.isEventOrganizer(eventId, userId);

    const reg = await db.select().from(eventRegistrations)
      .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
    
    if (reg.length > 0) {
      const attendance = await db.select().from(eventAttendance)
        .where(eq(eventAttendance.registrationId, reg[0].id));
      if (attendance.length > 0) {
        hasAttended = true;
      }
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="pt-24 pb-2">
        <EventTabs eventId={eventId} isOrganizer={isOrganizer} hasAttended={hasAttended} />
      </div>
      <main className="flex-1 px-6 pb-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
