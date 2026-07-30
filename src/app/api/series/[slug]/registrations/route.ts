import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { SeriesService } from "@/lib/services/series.service";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    const series = await SeriesService.getSeriesBySlug(slug);
    
    if (!series) {
      return NextResponse.json({ error: "Series not found" }, { status: 404 });
    }

    // Get user's TechPass
    const userProfile = await db.select().from(students).where(eq(students.userId, userId));
    if (!userProfile || userProfile.length === 0) {
      return NextResponse.json({ error: "TechPass required for registration" }, { status: 403 });
    }

    const techpassId = userProfile[0].techpassId;

    try {
      const registration = await SeriesService.registerForSeries(series.id, userId, techpassId);
      return NextResponse.json({ success: true, registration }, { status: 201 });
    } catch (regError: any) {
      if (regError.message === "Already registered for this series.") {
        return NextResponse.json({ error: regError.message }, { status: 409 });
      }
      throw regError;
    }

  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    const series = await SeriesService.getSeriesBySlug(slug);
    if (!series) {
      return NextResponse.json({ error: "Series not found" }, { status: 404 });
    }

    const isOrganizer = await SeriesService.isSeriesOrganizer(series.id, userId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const registrations = await SeriesService.getRegistrations(series.id);
    return NextResponse.json(registrations);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
