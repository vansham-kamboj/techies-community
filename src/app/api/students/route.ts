import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { studentSchema, updateStudentSchema } from "@/lib/validations";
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
    const parsed = studentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.format() }, { status: 400 });
    }
    
    const validated = parsed.data;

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
      name: validated.name,
      designation: validated.designation,
      organization: validated.organization,
      expertise: validated.expertise,
      instagram: validated.instagram || null,
      linkedin: validated.linkedin || null,
      github: validated.github || null,
      whatsapp: validated.whatsapp || null,
      email: validated.email || null,
    }).returning();

    return NextResponse.json({ 
      success: true, 
      techpassId: inserted[0].techpassId, 
      secureId: inserted[0].secureId 
    }, { status: 201 });
  } catch (error) {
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
    const parsed = updateStudentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.format() }, { status: 400 });
    }
    
    const validated = parsed.data;

    await db.update(students)
      .set({
        ...(validated.name && { name: validated.name }),
        ...(validated.designation && { designation: validated.designation }),
        ...(validated.organization && { organization: validated.organization }),
        ...(validated.expertise && { expertise: validated.expertise }),
        ...(validated.instagram !== undefined && { instagram: validated.instagram || null }),
        ...(validated.linkedin !== undefined && { linkedin: validated.linkedin || null }),
        ...(validated.github !== undefined && { github: validated.github || null }),
        ...(validated.whatsapp !== undefined && { whatsapp: validated.whatsapp || null }),
        ...(validated.email !== undefined && { email: validated.email || null }),
      })
      .where(eq(students.userId, userId));

    return NextResponse.json({ success: true });
  } catch (error) {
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
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
