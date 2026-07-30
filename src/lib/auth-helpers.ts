import { auth } from "@/auth";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function getAuthenticatedUserId(req?: Request): Promise<string | null> {
  // First, check for Bearer token (Mobile Auth) if Request is provided
  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const session = await db.query.sessions.findFirst({
        where: eq(sessions.sessionToken, token),
      });

      if (session && session.expires > new Date()) {
        return session.userId;
      }
    }
  }

  // Fallback to NextAuth cookies (Web Auth)
  const session = await auth();
  return session?.user?.id || null;
}
