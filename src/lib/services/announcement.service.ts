import { db } from "../db";
import { announcements } from "../db/schema";
import { eq, desc, isNull } from "drizzle-orm";

export class AnnouncementService {
  /**
   * Create a new announcement
   */
  static async createAnnouncement(data: {
    title: string;
    content: string;
    postedBy: string;
    eventId?: string;
  }) {
    const newAnnouncement = await db.insert(announcements).values({
      title: data.title,
      content: data.content,
      postedBy: data.postedBy,
      eventId: data.eventId,
    }).returning();

    return newAnnouncement[0];
  }

  /**
   * Get all global announcements
   */
  static async getGlobalAnnouncements() {
    return await db.select()
      .from(announcements)
      .where(isNull(announcements.eventId))
      .orderBy(desc(announcements.createdAt));
  }

  /**
   * Get all announcements for an event
   */
  static async getEventAnnouncements(eventId: string) {
    return await db.select()
      .from(announcements)
      .where(eq(announcements.eventId, eventId))
      .orderBy(desc(announcements.createdAt));
  }

  /**
   * Get all announcements (for a specific user's feed)
   * This should probably combine global announcements + announcements for events the user is registered for
   */
  static async getUserFeedAnnouncements(userId: string) {
    // For now, let's just return all announcements (global + event specific).
    // A more complex query could join on eventRegistrations to only show relevant ones.
    return await db.select()
      .from(announcements)
      .orderBy(desc(announcements.createdAt))
      .limit(20);
  }
}
