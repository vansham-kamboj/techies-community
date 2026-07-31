import { auth } from "@/auth";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function ConnectionsLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/connections");
  }

  const student = await db.query.students.findFirst({
    where: eq(students.userId, session.user.id),
  });

  if (!student) {
    redirect("/create?callbackUrl=/connections");
  }

  return <>{children}</>;
}
