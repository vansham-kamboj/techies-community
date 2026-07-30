import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { events, eventRegistrations, eventAttendance } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Since organizers can't easily be filtered using a simple relation because of eventRoles in our schema,
    // let's just get the events where the user is an organizer. 
    // Actually, EventService.getOrganizerEvents isn't built yet, so let's just query eventRoles.
    const { eventRoles } = await import("@/lib/db/schema");
    
    const roles = await db.select().from(eventRoles).where(eq(eventRoles.userId, userId));
    const eventIds = roles.map(r => r.eventId);

    if (eventIds.length === 0) {
      return NextResponse.json({
        totalAttendees: 0,
        activeEvents: 0,
        networkConnections: 0, // Placeholder as connections logic is isolated
        avgTurnout: 0,
        pendingApprovals: 0
      });
    }

    // Active events
    const activeEventsList = await db.select().from(events)
      .where(inArray(events.id, eventIds));
    const activeEvents = activeEventsList.filter(e => e.status !== 'completed' && e.status !== 'draft').length;

    // Total registrations
    const regs = await db.select().from(eventRegistrations)
      .where(inArray(eventRegistrations.eventId, eventIds));
    const totalAttendees = regs.filter(r => r.status === 'approved').length;
    const pendingApprovals = regs.filter(r => r.status === 'pending').length;

    // Attendance
    let avgTurnout = 0;
    if (totalAttendees > 0) {
      const regIds = regs.map(r => r.id);
      const attendances = await db.select().from(eventAttendance)
        .where(inArray(eventAttendance.registrationId, regIds));
      
      avgTurnout = Math.round((attendances.length / totalAttendees) * 100);
    }

    return NextResponse.json({
      totalAttendees,
      activeEvents,
      networkConnections: 0, // In real life, calculate connections at these events
      avgTurnout,
      pendingApprovals
    });

  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
