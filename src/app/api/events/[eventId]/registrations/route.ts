import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { RegistrationService } from "@/lib/services/registration.service";
import { EventService } from "@/lib/services/event.service";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can view registrations" }, { status: 403 });
    }

    const registrations = await RegistrationService.getRegistrationsForEvent(params.eventId);
    
    // Fetch user details for each registration (join mock)
    // Drizzle relations would be better here, but let's just do a manual join for now or rely on the UI fetching it.
    // Actually we need the student details (name, techpassId).
    const studentProfiles = await db.select().from(students);
    
    const enrichedRegistrations = registrations.map(reg => {
      const profile = studentProfiles.find(s => s.userId === reg.userId);
      return {
        ...reg,
        student: profile || null
      };
    });

    return NextResponse.json(enrichedRegistrations);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has a TechPass profile
    const userProfile = await db.select().from(students).where(eq(students.userId, userId));
    if (userProfile.length === 0) {
      return NextResponse.json({ error: "TechPass required to register" }, { status: 403 });
    }

    const techpassId = userProfile[0].techpassId;

    const registration = await RegistrationService.registerForEvent(params.eventId, userId, techpassId);

    return NextResponse.json({ success: true, registration: registration }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
