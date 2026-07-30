import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, sessions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if user exists
    let user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (user) {
      if (!user.passwordHash) {
        return NextResponse.json({ error: "Account exists with Google. Please log in with Google on the website." }, { status: 400 });
      }
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const insertedUsers = await db.insert(users).values({
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash,
    }).returning();
    user = insertedUsers[0];

    // Create session
    const sessionToken = crypto.randomUUID();
    const expires = new Date();
    expires.setDate(expires.getDate() + 30); // 30 days

    await db.insert(sessions).values({
      sessionToken,
      userId: user.id,
      expires,
    });

    return NextResponse.json({ sessionToken });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
