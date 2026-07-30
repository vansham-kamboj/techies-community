import { db } from "@/lib/db";
import { students, eventRegistrations, eventAttendance } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { EventService } from "@/lib/services/event.service";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { CertificateClient } from "./certificate-client";

export default async function CertificatePage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const userId = await getAuthenticatedUserId();

  if (!userId) {
    redirect("/login");
  }

  const event = await EventService.getEventById(eventId);
  if (!event) {
    notFound();
  }

  const userProfile = await db.select().from(students).where(eq(students.userId, userId));
  if (userProfile.length === 0) {
    redirect("/create");
  }
  const profile = userProfile[0];

  // Verify attendance
  const existingRegistration = await db.select().from(eventRegistrations)
    .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
  
  if (existingRegistration.length === 0 || existingRegistration[0].status !== 'approved') {
    redirect(`/events/${eventId}`);
  }

  const attendance = await db.select().from(eventAttendance).where(eq(eventAttendance.registrationId, existingRegistration[0].id));
  if (attendance.length === 0) {
    // Not checked in
    redirect(`/events/${eventId}`);
  }

  const checkInDate = new Date(attendance[0].checkedInAt);
  const formattedEventDate = new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center py-20 px-4 print:p-0 print:bg-white print:min-h-0">
      
      <div className="max-w-4xl w-full">
        <div className="mb-8 flex items-center justify-between print:hidden">
          <Link href={`/events/${eventId}`} className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
            <ArrowLeft size={16} /> Back to Event
          </Link>
        </div>

        <CertificateClient 
          studentName={profile.name}
          eventTitle={event.title}
          eventDate={formattedEventDate}
          techpassId={profile.techpassId}
          attendanceId={attendance[0].id}
        />
      </div>
    </main>
  );
}
