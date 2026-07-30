import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { SeriesService } from "@/lib/services/series.service";
import { seriesSchema } from "@/lib/validations";

export async function GET(req: Request) {
  try {
    const allSeries = await SeriesService.getAllSeries();
    return NextResponse.json(allSeries);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    
    // Zod validation
    const parsed = seriesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.format() }, { status: 400 });
    }

    const newSeries = await SeriesService.createSeries(parsed.data, userId);

    return NextResponse.json({ success: true, series: newSeries }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
