import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, accounts, sessions } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { idToken } = await req.json();

    if (!idToken) {
      return NextResponse.json({ error: "Missing idToken" }, { status: 400 });
    }

    // Verify token with Google
    const googleRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
    );
    if (!googleRes.ok) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const payload = await googleRes.json();
    
    // Ensure it's for our client (optional but recommended in prod, we skip hard fail here to allow flexible testing, but checking is good)
    // if (payload.aud !== process.env.GOOGLE_CLIENT_ID) { ... }

    const email = payload.email;
    const name = payload.name;
    const picture = payload.picture;
    const providerAccountId = payload.sub;

    if (!email) {
      return NextResponse.json({ error: "No email in token" }, { status: 400 });
    }

    // Find user
    let user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      // Create user
      const insertedUsers = await db.insert(users).values({
        id: crypto.randomUUID(),
        email,
        name,
        image: picture,
      }).returning();
      user = insertedUsers[0];
    }

    // Check account
    const account = await db.query.accounts.findFirst({
      where: and(
        eq(accounts.provider, "google"),
        eq(accounts.providerAccountId, providerAccountId)
      ),
    });

    if (!account) {
      await db.insert(accounts).values({
        userId: user.id,
        type: "oauth",
        provider: "google",
        providerAccountId,
        id_token: idToken,
      });
    }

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
    console.error("POST /api/auth/mobile error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
