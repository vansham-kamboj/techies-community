import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { eventSeries, seriesRegistrations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { SeriesService } from "@/lib/services/series.service";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    const series = await SeriesService.getSeriesBySlug(slug);

    if (!series) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (series.organizerId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const regs = await db.select().from(seriesRegistrations).where(eq(seriesRegistrations.seriesId, series.id));
    const events = await SeriesService.getSeriesEvents(series.id);

    return NextResponse.json({
      totalMembers: regs.length,
      totalSessions: events.length,
      completedSessions: events.filter(e => e.status === 'completed').length,
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
