"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Users, Calendar, ArrowLeft, TrendingUp, Settings, ExternalLink, Check, X } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function SeriesDashboardPage() {
  const { slug } = useParams() as { slug: string };
  const [metrics, setMetrics] = useState({ totalMembers: 0, totalSessions: 0, completedSessions: 0 });
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [seriesName, setSeriesName] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "registrations">("overview");
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch Analytics
        const analyticsRes = await fetch(`/api/series/${slug}/analytics`);
        if (analyticsRes.status === 401 || analyticsRes.status === 403) {
          router.push("/");
          return;
        }
        if (analyticsRes.ok) {
          const data = await analyticsRes.json();
          setMetrics(data);
          setSeriesName(slug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '));
        }

        // Fetch Registrations
        const regRes = await fetch(`/api/series/${slug}/registrations`);
        if (regRes.ok) {
          const data = await regRes.json();
          setRegistrations(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [slug, router]);

  const updateRegistration = async (registrationId: string, status: string) => {
    try {
      const res = await fetch(`/api/series/${slug}/registrations/${registrationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setRegistrations(prev => 
          prev.map(r => r.registration.id === registrationId ? { ...r, registration: { ...r.registration, status } } : r)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const pendingRegs = registrations.filter(r => r.registration.status === 'pending');
  const approvedRegs = registrations.filter(r => r.registration.status === 'approved');

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      
      <main className="flex-1 bg-[--background] pt-28 pb-16 px-6">
        <div className="space-y-8 max-w-6xl mx-auto">
          <Link href="/dashboard/series" className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm mb-2">
            <ArrowLeft size={16} /> Back to Series List
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-display text-[11px] uppercase tracking-[0.24em] text-[#5ed29c] opacity-80 mb-3 block">Series Dashboard</span>
              <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-white">
                {seriesName || "Loading..."}
              </h1>
              <p className="text-white/50 mt-2 text-sm">Manage your series, view analytics, and approve participants.</p>
            </div>
            <div className="flex gap-3">
              <Link
                href={`/series/${slug}`}
                className="press px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 transition-colors text-sm flex items-center gap-2"
              >
                <ExternalLink size={16} /> View Public Page
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 p-1 bg-white/[0.04] border border-white/10 rounded-[14px] w-fit mb-6">
            <button
              onClick={() => setActiveTab("overview")}
              className={`press px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${
                activeTab === "overview" ? "bg-[#5ed29c] text-black" : "text-white/60 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("registrations")}
              className={`press px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${
                activeTab === "registrations" ? "bg-[#5ed29c] text-black" : "text-white/60 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              Registrations
              {pendingRegs.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingRegs.length}</span>
              )}
            </button>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="liquid-glass p-6 flex flex-col justify-between h-[120px]">
                  <div className="flex items-center justify-between">
                    <Users className="text-[#5ed29c] opacity-80" size={20} />
                    <span className="text-white/40 text-xs font-medium uppercase tracking-wider">Total Members</span>
                  </div>
                  <h2 className="font-heading text-4xl text-white mt-auto">{loading ? "-" : approvedRegs.length}</h2>
                </div>

                <div className="liquid-glass p-6 flex flex-col justify-between h-[120px]" style={{ borderColor: "rgba(59,130,246,0.2)" }}>
                  <div className="flex items-center justify-between">
                    <Calendar className="text-blue-400 opacity-80" size={20} />
                    <span className="text-white/40 text-xs font-medium uppercase tracking-wider">Total Sessions</span>
                  </div>
                  <h2 className="font-heading text-4xl text-white mt-auto">{loading ? "-" : metrics.totalSessions}</h2>
                </div>

                <div className="liquid-glass p-6 flex flex-col justify-between h-[120px]">
                  <div className="flex items-center justify-between">
                    <TrendingUp className="text-orange-400 opacity-80" size={20} />
                    <span className="text-white/40 text-xs font-medium uppercase tracking-wider">Completed</span>
                  </div>
                  <h2 className="font-heading text-4xl text-white mt-auto">{loading ? "-" : metrics.completedSessions}</h2>
                </div>
              </div>

              {/* Detailed Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 liquid-glass p-6">
                  <h3 className="text-lg font-medium text-white mb-4 relative z-10">Engagement Analytics</h3>
                  <div className="flex flex-col items-center justify-center h-[300px] text-white/20 border border-dashed border-white/10 rounded-[16px] relative z-10">
                    <TrendingUp size={48} className="mb-4 opacity-50" />
                    <p className="text-sm">Detailed series analytics chart coming soon</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="liquid-glass p-6">
                    <h3 className="text-lg font-medium text-white mb-4 relative z-10">Quick Actions</h3>
                    <div className="space-y-2 relative z-10">
                      <Link href={`/events/create?series=${slug}`} className="block p-3 rounded-[10px] hover:bg-white/[0.05] transition-colors text-sm text-white/70 hover:text-white border border-transparent hover:border-white/5">
                        + Add Session to Series
                      </Link>
                      <button onClick={() => setActiveTab('registrations')} className="w-full text-left p-3 rounded-[10px] hover:bg-white/[0.05] transition-colors text-sm text-white/70 hover:text-white border border-transparent hover:border-white/5">
                        → Manage Participants
                      </button>
                      <button disabled className="w-full text-left p-3 rounded-[10px] hover:bg-white/[0.05] transition-colors text-sm text-white/70 hover:text-white border border-transparent hover:border-white/5 opacity-50 cursor-not-allowed">
                        <Settings size={14} className="inline mr-2" /> Edit Series Settings
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "registrations" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
              <div className="liquid-glass p-6">
                <h3 className="text-lg font-medium text-white mb-2 relative z-10">Pending Approvals ({pendingRegs.length})</h3>
                <p className="text-white/50 text-sm mb-6 relative z-10">Approving a user grants them access to ALL child events in this series.</p>
                
                {pendingRegs.length === 0 ? (
                  <div className="text-white/40 text-sm border border-dashed border-white/10 rounded-lg p-8 text-center relative z-10">
                    No pending registrations at the moment.
                  </div>
                ) : (
                  <div className="space-y-3 relative z-10">
                    {pendingRegs.map((reg) => (
                      <div key={reg.registration.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-[12px]">
                        <div>
                          <p className="text-white font-medium">{reg.student.name}</p>
                          <p className="text-white/40 text-xs mt-1">{reg.student.designation} @ {reg.student.organization}</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => updateRegistration(reg.registration.id, 'rejected')}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                          >
                            <X size={16} />
                          </button>
                          <button 
                            onClick={() => updateRegistration(reg.registration.id, 'approved')}
                            className="p-2 bg-[#5ed29c]/10 hover:bg-[#5ed29c]/20 text-[#5ed29c] rounded-lg transition-colors"
                          >
                            <Check size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="liquid-glass p-6">
                <h3 className="text-lg font-medium text-white mb-6 relative z-10">Approved Members ({approvedRegs.length})</h3>
                
                {approvedRegs.length === 0 ? (
                  <div className="text-white/40 text-sm border border-dashed border-white/10 rounded-lg p-8 text-center relative z-10">
                    No approved members yet.
                  </div>
                ) : (
                  <div className="space-y-3 relative z-10">
                    {approvedRegs.map((reg) => (
                      <div key={reg.registration.id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-[12px]">
                        <div>
                          <p className="text-white font-medium">{reg.student.name}</p>
                          <p className="text-white/40 text-xs mt-1">{reg.student.designation} @ {reg.student.organization}</p>
                        </div>
                        <span className="text-[#5ed29c] text-xs font-bold uppercase tracking-wider bg-[#5ed29c]/10 px-3 py-1 rounded-full">
                          Approved
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
