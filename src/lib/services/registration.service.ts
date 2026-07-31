import { db } from "../db";
import { eventRegistrations, events, students } from "../db/schema";
import { eq, and, sql } from "drizzle-orm";

export class RegistrationService {
  /**
   * Register a user for an event
   */
  static async registerForEvent(eventId: string, userId: string, techpassId: string) {
    // Check if already registered
    const existing = await db.select().from(eventRegistrations)
      .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
    
    if (existing.length > 0) {
      throw new Error("Already registered for this event.");
    }

    // Check capacity to see if waitlist is needed
    const [event] = await db.select().from(events).where(eq(events.id, eventId));
    if (!event) throw new Error("Event not found");

    const currentRegistrations = await db.select().from(eventRegistrations)
      .where(and(
        eq(eventRegistrations.eventId, eventId),
        eq(eventRegistrations.status, 'approved')
      ));

    let status = "pending";
    let waitlistPosition: number | null = null;

    if (event.capacity && currentRegistrations.length >= event.capacity) {
      status = "waitlisted";
      // Find max waitlist position
      const waitlistRegs = await db.select().from(eventRegistrations)
        .where(and(
          eq(eventRegistrations.eventId, eventId),
          eq(eventRegistrations.status, 'waitlisted')
        ));
      waitlistPosition = waitlistRegs.length + 1;
    }

    const newRegistration = await db.insert(eventRegistrations).values({
      eventId,
      userId,
      techpassId,
      status,
      waitlistPosition
    }).returning();

    return newRegistration[0];
  }

  /**
   * Update registration status (Approve / Reject)
   */
  static async updateRegistrationStatus(registrationId: string, status: string, eventId?: string) {
    const [existing] = await db.select().from(eventRegistrations).where(eq(eventRegistrations.id, registrationId));
    if (!existing) throw new Error("Registration not found");
    if (eventId && existing.eventId !== eventId) throw new Error("Registration does not belong to this event");

    const updated = await db.update(eventRegistrations)
      .set({ status, waitlistPosition: null })
      .where(eq(eventRegistrations.id, registrationId))
      .returning();
    
    // Auto-promote waitlist if someone is cancelled/rejected from an approved state, 
    // or if we just want to promote the next in line.
    // For simplicity, let's let organizers manually promote from the waitlist tab 
    // unless we strictly want automatic. Let's do automatic if an approved user cancels.
    if ((status === 'cancelled' || status === 'rejected') && existing.status === 'approved') {
      const waitlisted = await db.select().from(eventRegistrations)
        .where(and(
          eq(eventRegistrations.eventId, existing.eventId),
          eq(eventRegistrations.status, 'waitlisted')
        ))
        .orderBy(eventRegistrations.waitlistPosition);
      
      if (waitlisted.length > 0) {
        const nextInLine = waitlisted[0];
        await db.update(eventRegistrations)
          .set({ status: 'pending', waitlistPosition: null })
          .where(eq(eventRegistrations.id, nextInLine.id));
      }
    }

    return updated[0];
  }

  /**
   * Get all registrations for an event
   */
  static async getRegistrationsForEvent(eventId: string) {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, eventId));
  }

  /**
   * Get a user's registrations
   */
  static async getUserRegistrations(userId: string) {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.userId, userId));
  }
}
