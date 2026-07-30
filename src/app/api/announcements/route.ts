import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { AnnouncementService } from "@/lib/services/announcement.service";

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // For now, getting global announcements and event announcements
    const feed = await AnnouncementService.getUserFeedAnnouncements(userId);
    
    return NextResponse.json(feed);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
