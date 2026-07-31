import { db } from "../db";
import { userConnections, students, eventRegistrations, eventAttendance } from "../db/schema";
import { eq, and, inArray, not } from "drizzle-orm";
import { TechPassData } from "@/lib/utils";

export class ConnectionService {
  /**
   * Get all connections for a user, including manual scans and event co-attendees
   */
  static async getUserConnections(userId: string): Promise<TechPassData[]> {
    // 1. Get manually scanned connections
    const manualConnections = await db.select().from(userConnections).where(eq(userConnections.userId, userId));
    const manualTechpassIds = manualConnections.map(c => c.connectedTechpassId);

    // 2. Get events the user attended
    const userRegistrations = await db.select().from(eventRegistrations).where(and(eq(eventRegistrations.userId, userId), eq(eventRegistrations.status, 'approved')));
    const regIds = userRegistrations.map(r => r.id);
    
    let eventIdsAttended: string[] = [];
    if (regIds.length > 0) {
      const attendance = await db.select().from(eventAttendance).where(inArray(eventAttendance.registrationId, regIds));
      if (attendance.length > 0) {
        // user actually checked in
        const attendedRegIds = attendance.map(a => a.registrationId);
        eventIdsAttended = userRegistrations.filter(r => attendedRegIds.includes(r.id)).map(r => r.eventId);
      }
    }

    let coAttendeeTechpassIds: string[] = [];
    
    if (eventIdsAttended.length > 0) {
      // Find all registrations for these events that also checked in
      const coAttendeeRegistrations = await db.select().from(eventRegistrations).where(inArray(eventRegistrations.eventId, eventIdsAttended));
      const coAttendeeRegIds = coAttendeeRegistrations.map(r => r.id);
      
      if (coAttendeeRegIds.length > 0) {
        const coAttendance = await db.select().from(eventAttendance).where(inArray(eventAttendance.registrationId, coAttendeeRegIds));
        const checkedInRegIds = coAttendance.map(a => a.registrationId);
        
        coAttendeeTechpassIds = coAttendeeRegistrations
          .filter(r => checkedInRegIds.includes(r.id) && r.userId !== userId) // Exclude self
          .map(r => r.techpassId);
      }
    }

    const allConnectedTechpassIds = Array.from(new Set([...manualTechpassIds, ...coAttendeeTechpassIds]));

    if (allConnectedTechpassIds.length === 0) {
      return [];
    }

    // Fetch the actual student profiles for these techpassIds
    const connectedProfiles = await db.select().from(students).where(inArray(students.techpassId, allConnectedTechpassIds));

    // Map to TechPassData standard format
    return connectedProfiles.map(profile => {
      // determine if they are from manual scan to figure out scannedAt
      const manualRecord = manualConnections.find(m => m.connectedTechpassId === profile.techpassId);
      return {
        techpassId: profile.techpassId,
        name: profile.name,
        designation: profile.designation,
        organization: profile.organization,
        expertise: profile.expertise,
        instagram: profile.instagram || "",
        linkedin: profile.linkedin || "",
        github: profile.github || "",
        whatsapp: profile.whatsapp || "",
        email: profile.email || "",
        createdAt: profile.createdAt,
        scannedAt: manualRecord ? manualRecord.createdAt : new Date().toISOString() // Or attendance date if we joined properly, keeping simple for now
      };
    });
  }

  /**
   * Add a manual connection (QR Scan)
   */
  static async addConnection(userId: string, targetTechpassId: string) {
    // Check if it already exists
    const existing = await db.select().from(userConnections).where(and(eq(userConnections.userId, userId), eq(userConnections.connectedTechpassId, targetTechpassId)));
    
    if (existing.length > 0) {
      return existing[0];
    }

    // Find the target user ID if they exist on the platform
    const targetStudent = await db.select().from(students).where(eq(students.techpassId, targetTechpassId));
    const targetUserId = targetStudent.length > 0 ? targetStudent[0].userId : null;

    if (targetUserId === userId) {
      throw new Error("You cannot connect with yourself.");
    }

    const newConnection = await db.insert(userConnections).values({
      userId,
      connectedUserId: targetUserId,
      connectedTechpassId: targetTechpassId,
      source: "manual_scan"
    }).returning();

    return newConnection[0];
  }

  /**
   * Bulk sync connections from localStorage
   */
  static async syncLegacyConnections(userId: string, techpassIds: string[]) {
    if (techpassIds.length === 0) return { success: true, added: 0 };

    const existing = await db.select().from(userConnections).where(eq(userConnections.userId, userId));
    const existingIds = new Set(existing.map(e => e.connectedTechpassId));

    const toAdd = techpassIds.filter(id => !existingIds.has(id));

    if (toAdd.length === 0) return { success: true, added: 0 };

    // Resolve user IDs for the ones we are adding
    const targetStudents = await db.select().from(students).where(inArray(students.techpassId, toAdd));
    const studentMap = new Map(targetStudents.map(s => [s.techpassId, s.userId]));

    const values = toAdd.map(techpassId => ({
      userId,
      connectedUserId: studentMap.get(techpassId) || null,
      connectedTechpassId: techpassId,
      source: "manual_scan"
    }));

    await db.insert(userConnections).values(values);

    return { success: true, added: toAdd.length };
  }
}
