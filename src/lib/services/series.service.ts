import { db } from "../db";
import { eventSeries, seriesRegistrations, events, eventRegistrations, students } from "../db/schema";
import { eq, and, inArray } from "drizzle-orm";

export class SeriesService {
  /**
   * Fetch all event series.
   */
  static async getAllSeries() {
    return await db.select().from(eventSeries).orderBy(eventSeries.startDate);
  }

  /**
   * Fetch a single series by Slug
   */
  static async getSeriesBySlug(slug: string) {
    const result = await db.select().from(eventSeries).where(eq(eventSeries.slug, slug));
    return result[0] || null;
  }

  /**
   * Fetch a single series by ID
   */
  static async getSeriesById(id: string) {
    const result = await db.select().from(eventSeries).where(eq(eventSeries.id, id));
    return result[0] || null;
  }

  /**
   * Fetch all events in a series
   */
  static async getSeriesEvents(seriesId: string) {
    return await db.select().from(events).where(eq(events.seriesId, seriesId)).orderBy(events.date);
  }

  /**
   * Create a new series
   */
  static async createSeries(data: Omit<typeof eventSeries.$inferInsert, "id" | "organizerId" | "createdAt" | "updatedAt"> & { eventIds?: string[] }, organizerId: string) {
    const { eventIds, ...seriesData } = data;
    const newSeries = await db.insert(eventSeries).values({ ...seriesData, organizerId }).returning();
    const seriesId = newSeries[0].id;

    if (eventIds && eventIds.length > 0) {
      for (const eventId of eventIds) {
        await db.update(events).set({ seriesId }).where(eq(events.id, eventId));
      }
    }

    return newSeries[0];
  }

  /**
   * Register a user for an ENTIRE series (MODE 1)
   */
  static async registerForSeries(seriesId: string, userId: string, techpassId: string) {
    // 1. Check if already registered for the series
    const existing = await db.select().from(seriesRegistrations)
      .where(and(eq(seriesRegistrations.seriesId, seriesId), eq(seriesRegistrations.userId, userId)));
    
    if (existing.length > 0) {
      throw new Error("Already registered for this series.");
    }

    // 2. Create the series registration
    const newRegistration = await db.insert(seriesRegistrations).values({
      seriesId,
      userId,
      techpassId,
      status: "pending"
    }).returning();

    // 3. Auto-register for all current child events in this series
    const childEvents = await this.getSeriesEvents(seriesId);
    for (const event of childEvents) {
      // Check if already registered for the individual event
      const eventRegExists = await db.select().from(eventRegistrations)
        .where(and(eq(eventRegistrations.eventId, event.id), eq(eventRegistrations.userId, userId)));
      
      if (eventRegExists.length === 0) {
        await db.insert(eventRegistrations).values({
          eventId: event.id,
          userId,
          techpassId,
          status: "pending" // Should match series status ideally, but pending is safe
        });
      }
    }

    return newRegistration[0];
  }

  /**
   * Auto-enroll existing series members into a NEWLY added event
   */
  static async autoEnrollSeriesMembersToNewEvent(seriesId: string, newEventId: string) {
    const members = await db.select().from(seriesRegistrations).where(eq(seriesRegistrations.seriesId, seriesId));
    
    for (const member of members) {
      // Check if already registered
      const eventRegExists = await db.select().from(eventRegistrations)
        .where(and(eq(eventRegistrations.eventId, newEventId), eq(eventRegistrations.userId, member.userId)));
      
      if (eventRegExists.length === 0) {
        await db.insert(eventRegistrations).values({
          eventId: newEventId,
          userId: member.userId,
          techpassId: member.techpassId,
          status: member.status // Inherit the series registration status
        });
      }
    }
  }

  /**
   * Check if user is organizer of the series
   */
  static async isSeriesOrganizer(seriesId: string, userId: string): Promise<boolean> {
    const series = await this.getSeriesById(seriesId);
    return series?.organizerId === userId;
  }

  /**
   * Get all registrations for a series with student details
   */
  static async getRegistrations(seriesId: string) {
    return await db.select({
      registration: seriesRegistrations,
      student: students
    })
    .from(seriesRegistrations)
    .innerJoin(students, eq(seriesRegistrations.userId, students.userId))
    .where(eq(seriesRegistrations.seriesId, seriesId));
  }

  /**
   * Update a series registration and cascade to child events
   */
  static async updateRegistrationStatus(registrationId: string, status: "pending" | "approved" | "rejected" | "cancelled") {
    const updated = await db.update(seriesRegistrations)
      .set({ status })
      .where(eq(seriesRegistrations.id, registrationId))
      .returning();
    
    const reg = updated[0];
    if (!reg) throw new Error("Registration not found");

    const childEvents = await this.getSeriesEvents(reg.seriesId);
    if (childEvents.length > 0) {
      for (const event of childEvents) {
         await db.update(eventRegistrations)
           .set({ status })
           .where(and(
             eq(eventRegistrations.eventId, event.id),
             eq(eventRegistrations.userId, reg.userId)
           ));
      }
    }
    
    return reg;
  }
}
