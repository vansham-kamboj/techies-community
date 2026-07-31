import { db } from "../db";
import { eventAttendance, eventRegistrations, students } from "../db/schema";
import { eq, and, sql } from "drizzle-orm";

export class AttendanceService {
  /**
   * Mark attendance via QR scan (TechPass)
   */
  static async markAttendance(eventId: string, techpassId: string, scannerUserId: string) {
    // 1. Find the registration
    const registration = await db.select().from(eventRegistrations)
      .where(and(
        eq(eventRegistrations.eventId, eventId),
        eq(eventRegistrations.techpassId, techpassId)
      ));

    if (registration.length === 0) {
      throw new Error("Registration Not Found");
    }

    const reg = registration[0];

    // 2. Validate status
    if (reg.status !== "approved") {
      throw new Error(`Registration is ${reg.status}. Cannot mark attendance.`);
    }

    // 3. Check if already checked in
    const existingCheckin = await db.select().from(eventAttendance)
      .where(eq(eventAttendance.registrationId, reg.id));

    if (existingCheckin.length > 0) {
      throw new Error("Already Checked In");
    }

    // 4. Mark attendance
    const attendance = await db.insert(eventAttendance).values({
      registrationId: reg.id,
      checkedInBy: scannerUserId,
    }).returning();

    // 5. Award 10 community points
    await db.update(students)
      .set({ communityPoints: sql`${students.communityPoints} + 10` })
      .where(eq(students.userId, reg.userId));

    return attendance[0];
  }

  static async getEventAttendance(eventId: string) {
    return await db.select({
      id: eventAttendance.id,
      registrationId: eventAttendance.registrationId,
      checkedInAt: eventAttendance.checkedInAt,
      checkedInBy: eventAttendance.checkedInBy
    })
    .from(eventAttendance)
    .innerJoin(eventRegistrations, eq(eventAttendance.registrationId, eventRegistrations.id))
    .where(eq(eventRegistrations.eventId, eventId));
  }
}
