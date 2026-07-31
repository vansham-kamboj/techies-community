import { auth } from "@/auth";
import { db } from "@/lib/db";
import { students, eventSeries } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import Link from "next/link";
import { Calendar, Users, LayoutDashboard, ArrowRight } from "lucide-react";
import { RegistrationService } from "@/lib/services/registration.service";
import { ConnectionService } from "@/lib/services/connection.service";
import { EventService } from "@/lib/services/event.service";
import { SiteFooter } from "@/components/site-footer";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/profile");
  }

  const student = await db.query.students.findFirst({
    where: eq(students.userId, session.user.id),
  });

  const organizedEvents = await EventService.getUserOrganizedEventIds(session.user.id);
  const organizedSeries = await db.select().from(eventSeries).where(eq(eventSeries.organizerId, session.user.id));
  const isOrganizer = organizedEvents.length > 0 || organizedSeries.length > 0;

  const rawRegistrations = await RegistrationService.getUserRegistrations(session.user.id);
  const registrations = await Promise.all(
    rawRegistrations.map(async (reg) => {
      const event = await EventService.getEventById(reg.eventId);
      return { registration: reg, event };
    })
  );
  // ConnectionService might throw or return empty array if no TechPass
  let connections: any[] = [];
  if (student) {
    try {
      connections = await ConnectionService.getUserConnections(session.user.id);
    } catch (e) {
      // ignore
    }
  }

  return (
    <div className="flex flex-col min-h-screen">

      <main className="flex-1 bg-[--background] text-white pt-28 pb-16 px-6">
        <div className="max-w-4xl mx-auto rise">
          
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between mb-10">
            <div>
              <h1 className="text-4xl md:text-5xl font-medium tracking-tight">
                Your <em>Profile</em>
              </h1>
            </div>
            
            {isOrganizer && (
              <Link href="/dashboard" className="press flex items-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 px-5 py-2.5 rounded-[12px] font-semibold text-sm transition-colors border border-primary/20">
                <LayoutDashboard size={16} /> Organizer Dashboard
              </Link>
            )}
          </div>

          {!student ? (
            <div className="py-16 text-center border border-dashed border-white/10 rounded-[24px]">
              <h2 className="text-2xl font-medium mb-4">No TechPass found</h2>
              <p className="text-white/50 mb-8 font-medium">You haven't created your TechPass yet.</p>
              <a href="/create" className="press btn-primary">
                Create TechPass
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Profile Editor */}
              <div className="lg:col-span-2 space-y-8">
                <div className="liquid-glass p-8 rounded-[24px] border border-white/5">
                  <h2 className="text-xl font-medium mb-6">TechPass Details</h2>
                  <ProfileForm initialData={student} sessionUser={session.user} />
                </div>
                
                {/* Event Registrations */}
                <div className="liquid-glass p-8 rounded-[24px] border border-white/5">
                  <div className="flex items-center gap-3 mb-6">
                    <Calendar className="text-primary" size={24} />
                    <h2 className="text-xl font-medium">My Registrations</h2>
                  </div>
                  
                  {registrations.length === 0 ? (
                    <div className="text-center py-8 text-white/40 text-sm">
                      You haven't registered for any events yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {registrations.filter(r => r.event).map(reg => (
                        <Link href={`/events/${reg.event!.id}`} key={reg.registration.id} className="block group">
                          <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.05] transition-colors">
                            <div>
                              <p className="font-medium text-white group-hover:text-primary transition-colors">{reg.event!.title}</p>
                              <p className="text-xs text-white/40 mt-1">{new Date(reg.event!.date).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full
                                ${reg.registration.status === 'approved' ? 'bg-[#5ed29c]/10 text-[#5ed29c]' : ''}
                                ${reg.registration.status === 'pending' ? 'bg-orange-500/10 text-orange-400' : ''}
                                ${reg.registration.status === 'waitlisted' ? 'bg-blue-500/10 text-blue-400' : ''}
                                ${reg.registration.status === 'rejected' ? 'bg-red-500/10 text-red-500' : ''}
                              `}>
                                {reg.registration.status}
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-8">
                {/* Connections Preview */}
                <div className="liquid-glass p-6 rounded-[24px] border border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Users className="text-blue-400" size={20} />
                      <h2 className="text-lg font-medium">Network</h2>
                    </div>
                    <span className="text-white/40 text-sm">{connections.length}</span>
                  </div>

                  {connections.length === 0 ? (
                    <div className="text-center py-6 text-white/40 text-sm">
                      No connections yet. Attend events to network!
                    </div>
                  ) : (
                    <div className="space-y-3 mb-6">
                      {connections.slice(0, 4).map((c, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold">{c.name.charAt(0)}</span>
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-sm font-medium truncate">{c.name}</p>
                            <p className="text-xs text-white/40 truncate">{c.designation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <Link href="/connections" className="press w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-colors text-sm font-medium">
                    View All Connections <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
