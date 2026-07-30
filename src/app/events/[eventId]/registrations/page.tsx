"use client";
import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Search, AlertCircle } from "lucide-react";

export default function RegistrationsDashboard({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRegId, setExpandedRegId] = useState<string | null>(null);

  useEffect(() => {
    fetchRegistrations();
  }, [eventId]);

  const fetchRegistrations = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/registrations`);
      if (!res.ok) throw new Error("Failed to fetch registrations");
      const data = await res.json();
      setRegistrations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading registrations");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (registrationId: string, newStatus: string) => {
    try {
      // Optimistic update
      setRegistrations(regs => regs.map(r => r.id === registrationId ? { ...r, status: newStatus } : r));

      const res = await fetch(`/api/events/${eventId}/registrations/${registrationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }
    } catch (err) {
      alert("Error updating status");
      fetchRegistrations(); // Revert on failure
    }
  };

  if (loading) {
    return <div className="min-h-screen pt-32 pb-24 text-center text-white/50">Loading registrations...</div>;
  }

  return (
    <main className="min-h-screen pt-32 pb-24 bg-[--background]">
      <div className="container mx-auto px-4 max-w-5xl">
        <button onClick={() => router.push(`/events/${eventId}/dashboard`)} className="text-[#5ed29c] text-sm mb-8 hover:underline">
          &larr; Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="font-heading text-4xl tracking-tight text-white mb-2">Event Registrations</h1>
            <p className="text-white/50">Manage attendees for this event.</p>
          </div>
          
          <button 
            onClick={() => router.push(`/events/${eventId}/scan`)}
            className="press flex items-center gap-2 bg-[#5ed29c] text-black px-6 py-3 rounded-[12.8px] font-semibold hover:bg-[#4fd6b0] transition-colors"
          >
            <Search size={18} />
            Scan TechPass
          </button>
        </div>

        {error ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-[12.8px] flex items-center gap-3">
            <AlertCircle size={20} /> {error}
          </div>
        ) : registrations.length === 0 ? (
          <div className="text-center py-24 bg-white/[0.02] border border-white/5 rounded-3xl">
            <h3 className="text-xl font-medium text-white mb-2">No registrations yet</h3>
            <p className="text-white/50">When users apply for this event, they will appear here.</p>
          </div>
        ) : (
          <div className="bg-white/[0.03] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] rounded-[24px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="p-4 font-display text-[10px] uppercase tracking-wider text-white/40">Attendee</th>
                    <th className="p-4 font-display text-[10px] uppercase tracking-wider text-white/40">TechPass ID</th>
                    <th className="p-4 font-display text-[10px] uppercase tracking-wider text-white/40">Applied At</th>
                    <th className="p-4 font-display text-[10px] uppercase tracking-wider text-white/40">Status</th>
                    <th className="p-4 font-display text-[10px] uppercase tracking-wider text-white/40 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map(reg => (
                    <React.Fragment key={reg.id}>
                      <tr 
                        className="border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer"
                        onClick={() => setExpandedRegId(expandedRegId === reg.id ? null : reg.id)}
                      >
                        <td className="p-4">
                          <div className="font-medium text-white">{reg.student?.name || "Unknown"}</div>
                          <div className="text-xs text-white/40">{reg.student?.designation} • {reg.student?.organization}</div>
                        </td>
                        <td className="p-4">
                          <span className="font-mono text-xs bg-white/10 px-2 py-1 rounded text-white/70">
                            {reg.techpassId}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-white/60">
                          {new Date(reg.registeredAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider
                            ${reg.status === 'approved' ? 'bg-[#5ed29c]/10 text-[#5ed29c] border border-[#5ed29c]/20' : ''}
                            ${reg.status === 'pending' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : ''}
                            ${reg.status === 'waitlisted' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : ''}
                            ${reg.status === 'rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : ''}
                          `}>
                            {reg.status} {reg.status === 'waitlisted' && reg.waitlistPosition ? `#${reg.waitlistPosition}` : ''}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {(reg.status !== 'approved' && reg.status !== 'waitlisted') && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); updateStatus(reg.id, 'approved'); }}
                              className="p-2 bg-[#5ed29c]/10 text-[#5ed29c] rounded-lg hover:bg-[#5ed29c]/20 transition-colors"
                              title="Approve"
                            >
                              <Check size={16} />
                            </button>
                          )}
                          {reg.status === 'waitlisted' && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); updateStatus(reg.id, 'approved'); }}
                              className="px-3 py-1.5 bg-blue-500/10 text-blue-400 text-xs font-semibold rounded-lg hover:bg-blue-500/20 transition-colors"
                              title="Promote from waitlist"
                            >
                              Promote
                            </button>
                          )}
                          {reg.status !== 'rejected' && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); updateStatus(reg.id, 'rejected'); }}
                              className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          )}
                        </td>
                      </tr>
                      {expandedRegId === reg.id && (
                        <tr className="bg-white/[0.01]">
                          <td colSpan={5} className="p-4 border-b border-white/5">
                            <div className="p-4 bg-black/20 rounded-[12.8px] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-white/40 mb-1">Email</p>
                                <p className="text-white">{reg.student?.email || "N/A"}</p>
                              </div>
                              <div>
                                <p className="text-white/40 mb-1">WhatsApp</p>
                                <p className="text-white">{reg.student?.whatsapp || "N/A"}</p>
                              </div>
                              <div>
                                <p className="text-white/40 mb-1">Socials</p>
                                <div className="flex items-center gap-3">
                                  {reg.student?.linkedin && <a href={reg.student.linkedin} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">LinkedIn</a>}
                                  {reg.student?.github && <a href={reg.student.github} target="_blank" rel="noreferrer" className="text-white hover:underline">GitHub</a>}
                                  {reg.student?.instagram && <a href={reg.student.instagram} target="_blank" rel="noreferrer" className="text-pink-400 hover:underline">Instagram</a>}
                                  {(!reg.student?.linkedin && !reg.student?.github && !reg.student?.instagram) && <span className="text-white/30">N/A</span>}
                                </div>
                              </div>
                              <div>
                                <p className="text-white/40 mb-1">Expertise</p>
                                <div className="flex flex-wrap gap-2">
                                  {reg.student?.expertise && reg.student.expertise.length > 0 ? reg.student.expertise.map((exp: string) => (
                                    <span key={exp} className="bg-white/10 px-2 py-0.5 rounded text-xs text-white/80">{exp}</span>
                                  )) : <span className="text-white/30">N/A</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
