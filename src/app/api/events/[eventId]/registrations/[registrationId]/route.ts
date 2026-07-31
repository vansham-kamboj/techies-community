import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { RegistrationService } from "@/lib/services/registration.service";
import { EventService } from "@/lib/services/event.service";

export async function PATCH(req: Request, props: { params: Promise<{ eventId: string, registrationId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can update registration status" }, { status: 403 });
    }

    const body = await req.json();
    if (!body.status || !["pending", "approved", "rejected", "cancelled"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await RegistrationService.updateRegistrationStatus(params.registrationId, body.status, params.eventId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
