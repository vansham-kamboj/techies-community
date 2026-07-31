import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { eventSpeakers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { EventService } from "@/lib/services/event.service";

export async function GET(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const speakers = await db.select().from(eventSpeakers).where(eq(eventSpeakers.eventId, params.eventId));
    return NextResponse.json(speakers);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const userId = await getAuthenticatedUserId(req);
    const params = await props.params;
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const isOrg = await EventService.isEventOrganizer(params.eventId, userId);
    if (!isOrg) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    const body = await req.json();
    const speakers = body.speakers || [];

    // Delete existing speakers
    await db.delete(eventSpeakers).where(eq(eventSpeakers.eventId, params.eventId));

    // Insert new speakers
    if (speakers.length > 0) {
      await db.insert(eventSpeakers).values(
        speakers.map((s: any) => ({
          eventId: params.eventId,
          name: s.name,
          role: s.role,
          bio: s.bio,
          imageUrl: s.imageUrl
        }))
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
