import { db } from "../db";
import { events, eventRoles, eventSpeakers, eventSeries } from "../db/schema";
import { eq, and } from "drizzle-orm";

export class EventService {
  /**
   * Fetch all events. In a real app, this should support pagination and filtering.
   */
  static async getAllEvents() {
    return await db.select().from(events).orderBy(events.date);
  }

  /**
   * Fetch a single event by ID
   */
  static async getEventById(eventId: string) {
    const result = await db.select().from(events).where(eq(events.id, eventId));
    return result[0] || null;
  }

  /**
   * Fetch an event with its speakers and organizers
   */
  static async getEventDetails(eventId: string) {
    const event = await this.getEventById(eventId);
    if (!event) return null;

    const speakers = await db.select().from(eventSpeakers).where(eq(eventSpeakers.eventId, eventId));
    const organizers = await db.select().from(eventRoles).where(eq(eventRoles.eventId, eventId));
    let series = null;
    if (event.seriesId) {
      const seriesResult = await db.select().from(eventSeries).where(eq(eventSeries.id, event.seriesId));
      series = seriesResult[0] || null;
    }

    return {
      ...event,
      speakers,
      organizers,
      series
    };
  }

  /**
   * Create a new event
   */
  static async createEvent(data: typeof events.$inferInsert, creatorUserId: string) {
    const newEvent = await db.insert(events).values(data).returning();
    
    // Assign creator as superadmin or organizer for this event
    if (newEvent[0]) {
      await db.insert(eventRoles).values({
        eventId: newEvent[0].id,
        userId: creatorUserId,
        role: "admin",
      });
    }

    return newEvent[0];
  }

  /**
   * Update an event
   */
  static async updateEvent(eventId: string, data: Partial<typeof events.$inferInsert>) {
    const updated = await db.update(events)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(events.id, eventId))
      .returning();
    return updated[0];
  }

  /**
   * Delete an event
   */
  static async deleteEvent(eventId: string) {
    await db.delete(events).where(eq(events.id, eventId));
    return true;
  }

  /**
   * Check if user is organizer of event
   */
  static async isEventOrganizer(eventId: string, userId: string): Promise<boolean> {
    const roles = await db.select().from(eventRoles).where(and(eq(eventRoles.eventId, eventId), eq(eventRoles.userId, userId)));
    return roles.length > 0 && (roles[0].role === 'admin' || roles[0].role === 'organizer');
  }

  /**
   * Get all event IDs where user is organizer
   */
  static async getUserOrganizedEventIds(userId: string): Promise<string[]> {
    const roles = await db.select().from(eventRoles).where(and(eq(eventRoles.userId, userId), eq(eventRoles.role, 'admin')));
    const organizerRoles = await db.select().from(eventRoles).where(and(eq(eventRoles.userId, userId), eq(eventRoles.role, 'organizer')));
    return [...roles, ...organizerRoles].map(r => r.eventId);
  }
}
