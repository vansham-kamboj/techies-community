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
      <main className="flex-1 bg-background text-white pt-28 pb-16 px-6 relative overflow-hidden">
        {/* Subtle background glows */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-[#5ed29c]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-[#5ed29c]/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-3xl mx-auto relative z-10 rise">
          <h1 className="text-4xl md:text-5xl font-heading mb-8">
            <span className="text-white">Your</span>{" "}
            <span className="text-[#5ed29c]">Profile</span>
          </h1>
          {!student ? (
            <div className="text-center p-12 bg-white/[0.03] backdrop-blur-md rounded-[18px] border border-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05),0_30px_70px_-20px_rgba(0,0,0,0.8)]">
              <h2 className="text-2xl font-heading mb-4">No TechPass found</h2>
              <p className="text-white/50 mb-8 font-medium">You haven't created your TechPass yet.</p>
              <a href="/create" className="press inline-flex items-center justify-center bg-[#5ed29c] text-black font-semibold rounded-[12px] py-3 px-8 transition-colors hover:bg-[#4fd6b0]">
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
