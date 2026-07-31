import { db } from "../db";
import { announcements, eventRegistrations } from "../db/schema";
import { eq, desc, isNull, inArray, or } from "drizzle-orm";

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
   * Combines global announcements + announcements for events the user is registered for
   */
  static async getUserFeedAnnouncements(userId: string) {
    const userRegs = await db.select({ eventId: eventRegistrations.eventId })
      .from(eventRegistrations)
      .where(eq(eventRegistrations.userId, userId));
    
    const eventIds = userRegs.map(r => r.eventId);

    const conditions = [];
    conditions.push(isNull(announcements.eventId)); // global
    if (eventIds.length > 0) {
      conditions.push(inArray(announcements.eventId, eventIds));
    }

    return await db.select()
      .from(announcements)
      .where(or(...conditions))
      .orderBy(desc(announcements.createdAt))
      .limit(20);
  }
}
