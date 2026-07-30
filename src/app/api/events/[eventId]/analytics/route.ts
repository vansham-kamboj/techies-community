import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { EventService } from "@/lib/services/event.service";
import { RegistrationService } from "@/lib/services/registration.service";
import { db } from "@/lib/db";
import { eventAttendance } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";

export async function GET(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can view analytics" }, { status: 403 });
    }

    const event = await EventService.getEventById(params.eventId);
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const registrations = await RegistrationService.getRegistrationsForEvent(params.eventId);
    
    let totalCheckedIn = 0;
    if (registrations.length > 0) {
      const regIds = registrations.map(r => r.id);
      const attendance = await db.select().from(eventAttendance).where(inArray(eventAttendance.registrationId, regIds));
      totalCheckedIn = attendance.length;
    }

    const analytics = {
      totalRegistrations: registrations.length,
      approved: registrations.filter(r => r.status === 'approved').length,
      pending: registrations.filter(r => r.status === 'pending').length,
      rejected: registrations.filter(r => r.status === 'rejected').length,
      cancelled: registrations.filter(r => r.status === 'cancelled').length,
      waitlisted: registrations.filter(r => r.status === 'waitlisted').length,
      checkedIn: totalCheckedIn,
      capacity: event.capacity,
      remainingSeats: event.capacity ? event.capacity - registrations.filter(r => r.status === 'approved').length : null,
      attendancePercentage: registrations.filter(r => r.status === 'approved').length > 0 
        ? Math.round((totalCheckedIn / registrations.filter(r => r.status === 'approved').length) * 100) 
        : 0
    };

    return NextResponse.json(analytics);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
