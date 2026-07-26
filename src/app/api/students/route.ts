import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sanitizeTechPassData } from "@/lib/utils";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const student = await db.query.students.findFirst({
      where: eq(students.userId, userId),
    });

    if (!student) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(student);
  } catch (error) {
    console.error("GET /api/students error:", error instanceof Error ? error.message : "Unknown error");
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
    const sanitized = sanitizeTechPassData(body);

    if (!sanitized) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    // Check if a pass already exists for this user
    const existing = await db.query.students.findFirst({
      where: eq(students.userId, userId),
    });

    if (existing) {
      return NextResponse.json({ error: "TechPass already exists. Use PATCH to update." }, { status: 409 });
    }

    const newTechpassId = `TECH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const inserted = await db.insert(students).values({
      userId: userId,
      techpassId: newTechpassId,
      name: sanitized.name,
      designation: sanitized.designation,
      organization: sanitized.organization,
      expertise: sanitized.expertise,
      instagram: sanitized.instagram || null,
      linkedin: sanitized.linkedin || null,
      github: sanitized.github || null,
      whatsapp: sanitized.whatsapp || null,
      email: sanitized.email || null,
    }).returning();

    return NextResponse.json({ 
      success: true, 
      techpassId: inserted[0].techpassId, 
      secureId: inserted[0].secureId 
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/students error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const sanitized = sanitizeTechPassData(body);

    if (!sanitized) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    await db.update(students)
      .set({
        name: sanitized.name,
        designation: sanitized.designation,
        organization: sanitized.organization,
        expertise: sanitized.expertise,
        instagram: sanitized.instagram || null,
        linkedin: sanitized.linkedin || null,
        github: sanitized.github || null,
        whatsapp: sanitized.whatsapp || null,
        email: sanitized.email || null,
      })
      .where(eq(students.userId, userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/students error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db.delete(students).where(eq(students.userId, userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/students error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
