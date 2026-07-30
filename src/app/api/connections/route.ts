import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { ConnectionService } from "@/lib/services/connection.service";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { connectionScanSchema } from "@/lib/validations";

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const connections = await ConnectionService.getUserConnections(userId);
    return NextResponse.json(connections);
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
    const parsed = connectionScanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.format() }, { status: 400 });
    }

    // Verify it's a valid TechPass on our platform
    const targetStudent = await db.select().from(students).where(eq(students.techpassId, parsed.data.techpassId));
    if (targetStudent.length === 0) {
      // Allow legacy saves, but just return a success so the frontend knows we saved it
    }

    const connection = await ConnectionService.addConnection(userId, parsed.data.techpassId);

    return NextResponse.json({ success: true, connection }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
