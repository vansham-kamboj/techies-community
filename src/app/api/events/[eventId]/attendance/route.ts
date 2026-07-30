import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { AttendanceService } from "@/lib/services/attendance.service";
import { EventService } from "@/lib/services/event.service";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request, props: { params: Promise<{ eventId: string }> }) {
  try {
    const params = await props.params;
    const scannerUserId = await getAuthenticatedUserId(req);
    
    if (!scannerUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isOrganizer = await EventService.isEventOrganizer(params.eventId, scannerUserId);
    if (!isOrganizer) {
      return NextResponse.json({ error: "Forbidden: Only event organizers can scan for attendance" }, { status: 403 });
    }

    const body = await req.json();
    const { techpassId } = body;

    if (!techpassId) {
      return NextResponse.json({ error: "TechPass ID is required" }, { status: 400 });
    }

    // Call the service to mark attendance
    const attendanceRecord = await AttendanceService.markAttendance(params.eventId, techpassId, scannerUserId);

    // Fetch attendee details to return a nice welcome message
    const student = await db.select().from(students).where(eq(students.techpassId, techpassId));
    const attendeeName = student.length > 0 ? student[0].name : "Attendee";

    return NextResponse.json({ 
      success: true, 
      message: `Welcome, ${attendeeName}!`, 
      attendance: attendanceRecord 
    }, { status: 201 });

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal server error";
    
    // Map specific service errors to user-friendly HTTP statuses
    let status = 400;
    if (errorMsg === "Registration Not Found") status = 404;
    else if (errorMsg.includes("Cannot mark attendance")) status = 403;
    else if (errorMsg === "Already Checked In") status = 409;
    
    return NextResponse.json({ error: errorMsg }, { status });
  }
}
