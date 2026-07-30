import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { SeriesService } from "@/lib/services/series.service";

export async function PATCH(req: Request, props: { params: Promise<{ slug: string, registrationId: string }> }) {
  try {
    const params = await props.params;
    const userId = await getAuthenticatedUserId(req);
    
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const series = await SeriesService.getSeriesBySlug(params.slug);
    if (!series) {
      return NextResponse.json({ error: "Series not found" }, { status: 404 });
    }

    const isOrganizer = await SeriesService.isSeriesOrganizer(series.id, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only series organizers can update registration status" }, { status: 403 });
    }

    const body = await req.json();
    if (!body.status || !["pending", "approved", "rejected", "cancelled"].includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await SeriesService.updateRegistrationStatus(params.registrationId, body.status);

    return NextResponse.json({ success: true, registration: updated });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
