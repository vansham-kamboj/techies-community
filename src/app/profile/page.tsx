import { auth } from "@/auth";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile");
  }

  const student = await db.query.students.findFirst({
    where: eq(students.userId, session.user.id),
  });

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 bg-[--background] text-white pt-28 pb-16 px-6">
        <div className="max-w-3xl mx-auto rise">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight mb-8">
            Your <em>Profile</em>
          </h1>
          {!student ? (
            <div className="py-16 text-center border border-dashed border-white/10 rounded-[24px]">
              <h2 className="text-2xl font-medium mb-4">No TechPass found</h2>
              <p className="text-white/50 mb-8 font-medium">You haven't created your TechPass yet.</p>
              <a href="/create" className="press btn-primary">
                Create TechPass
              </a>
            </div>
          ) : (
            <ProfileForm initialData={student} sessionUser={session.user} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
