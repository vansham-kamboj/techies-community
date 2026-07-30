import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { EventService } from "@/lib/services/event.service";
import { updateEventSchema } from "@/lib/validations";

export async function GET(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const event = await EventService.getEventDetails(params.eventId);
    
    if (!event) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    
    return NextResponse.json(event);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can edit this event" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.format() }, { status: 400 });
    }

    const updatedEvent = await EventService.updateEvent(params.eventId, {
      ...parsed.data,
      id: undefined, 
      createdAt: undefined,
      updatedAt: undefined
    });

    return NextResponse.json({ success: true, event: updatedEvent });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can delete this event" }, { status: 403 });
    }

    await EventService.deleteEvent(params.eventId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
