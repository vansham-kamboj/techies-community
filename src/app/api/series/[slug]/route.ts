import { NextResponse } from "next/server";
import { SeriesService } from "@/lib/services/series.service";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const series = await SeriesService.getSeriesBySlug(slug);
    
    if (!series) {
      return NextResponse.json({ error: "Series not found" }, { status: 404 });
    }

    const events = await SeriesService.getSeriesEvents(series.id);

    return NextResponse.json({ ...series, events });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
