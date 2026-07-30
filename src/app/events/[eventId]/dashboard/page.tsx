"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, AlertCircle, QrCode } from "lucide-react";
import Link from "next/link";
import { CheckInScannerModal } from "@/components/events/check-in-scanner-modal";
import { DashboardHeader } from "@/components/events/dashboard-header";

export default function OrganizerDashboard({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, [eventId]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/analytics`);
      if (!res.ok) {
        if (res.status === 403) throw new Error("Forbidden: You are not an organizer of this event.");
        throw new Error("Failed to load analytics");
      }
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error loading dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[--background] text-white/50">
        Loading dashboard...
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen pt-28 pb-16 px-6 bg-[--background]">
        <div className="max-w-5xl mx-auto">
          <button onClick={() => router.push(`/events`)} className="text-white/50 hover:text-white transition-colors text-sm mb-8">
            ← Back to Events
          </button>
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-[12.8px] flex items-center gap-3">
            <AlertCircle size={24} /> {error}
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <DashboardHeader onScan={() => setIsScannerOpen(true)} />
      <main className="min-h-screen pt-28 pb-16 px-6 bg-[--background] text-white">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <Link href="/events" className="text-white/50 hover:text-white transition-colors text-sm">
          ← Back to Events
        </Link>

        {/* Page Header + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mt-8 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-2">
              Organizer <em>Dashboard</em>
            </h1>
            <p className="text-white/50">Overview and analytics for your event.</p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href={`/events/${eventId}/edit`}
              className="press px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 transition-colors text-sm"
            >
              Edit Event
            </Link>
            <Link
              href={`/events/${eventId}/registrations`}
              className="press flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 transition-colors text-sm"
            >
              <Users size={16} /> Manage Attendees
            </Link>
          </div>
        </div>

        <CheckInScannerModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          eventId={eventId}
        />

        {/* Analytics Grid — Liquid Glass */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="liquid-glass p-5 flex items-center justify-between">
            <h3 className="font-heading text-4xl text-white relative z-10">{analytics.totalRegistrations}</h3>
            <p className="text-white/50 text-sm font-medium text-right leading-tight relative z-10">Total<br/>Registrations</p>
          </div>

          <div className="liquid-glass p-5 flex items-center justify-between" style={{ borderColor: "rgba(94,210,156,0.2)" }}>
            <h3 className="font-heading text-4xl text-[#5ed29c] relative z-10">{analytics.approved}</h3>
            <p className="text-[#5ed29c]/80 text-sm font-medium text-right leading-tight relative z-10">Approved<br/>Attendees</p>
          </div>

          <div className="liquid-glass p-5 flex items-center justify-between" style={{ borderColor: "rgba(249,115,22,0.2)" }}>
            <h3 className="font-heading text-4xl text-orange-400 relative z-10">{analytics.pending}</h3>
            <p className="text-orange-400/80 text-sm font-medium text-right leading-tight relative z-10">Pending<br/>Requests</p>
          </div>

          <div className="liquid-glass p-5 flex items-center justify-between" style={{ borderColor: "rgba(59,130,246,0.2)" }}>
            <h3 className="font-heading text-4xl text-blue-400 relative z-10">
              {analytics.checkedIn} <span className="text-lg opacity-50">/ {analytics.approved}</span>
            </h3>
            <p className="text-blue-400/80 text-sm font-medium text-right leading-tight relative z-10">Checked In<br/>At Door</p>
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Attendance Donut */}
          <div className="lg:col-span-2 liquid-glass p-6">
            <h3 className="text-lg font-medium text-white mb-6 relative z-10">Attendance Overview</h3>
            <div className="flex flex-col items-center justify-center py-8 relative z-10">
              <div className="relative w-48 h-48 mb-4">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <path className="text-white/10" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-[#5ed29c]" strokeWidth="3" strokeDasharray={`${analytics.attendancePercentage}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="font-heading text-4xl text-white">{analytics.attendancePercentage}%</span>
                  <span className="text-xs text-white/50 uppercase tracking-widest mt-1">Turnout</span>
                </div>
              </div>
              <p className="text-white/50 text-sm text-center max-w-sm">
                {analytics.attendancePercentage}% of approved attendees have checked in at the door.
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="liquid-glass p-6 space-y-6">
            <h3 className="text-lg font-medium text-white mb-4 relative z-10">Quick Stats</h3>

            <div className="relative z-10">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-white/50">Capacity Filled</span>
                <span className="text-white">{analytics.capacity ? Math.round((analytics.approved / analytics.capacity) * 100) : 0}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-white h-2 rounded-full" style={{ width: `${analytics.capacity ? Math.min((analytics.approved / analytics.capacity) * 100, 100) : 0}%` }}></div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 relative z-10">
              <p className="text-white/50 text-sm mb-1">Seats Remaining</p>
              <p className="text-2xl font-medium text-white">{analytics.remainingSeats ?? "Unlimited"}</p>
            </div>

            <div className="pt-4 border-t border-white/10 relative z-10">
              <p className="text-white/50 text-sm mb-1">Waitlisted</p>
              <p className="text-2xl font-medium text-blue-400">{analytics.waitlisted || 0}</p>
            </div>

            <div className="pt-4 border-t border-white/10 relative z-10">
              <p className="text-white/50 text-sm mb-1">Rejected Applications</p>
              <p className="text-2xl font-medium text-red-400">{analytics.rejected}</p>
            </div>
          </div>
        </div>
      </div>
    </main>

    {/* Fixed Scan Button (Mobile & Desktop) */}
    <div className="fixed bottom-6 right-6 z-50">
      <button 
        onClick={() => setIsScannerOpen(true)}
        className="cursor-pointer press flex items-center justify-center gap-2 bg-[#5ed29c] text-black font-bold p-0 w-14 h-14 md:w-auto md:h-auto md:px-6 md:py-4 rounded-full shadow-[0_10px_40px_rgba(94,210,156,0.3)] hover:bg-[#4fd6b0] transition-colors border border-[#5ed29c]/50"
      >
        <QrCode size={24} className="md:w-5 md:h-5" /> 
        <span className="hidden md:inline text-sm">Scan QR</span>
      </button>
    </div>
    </>
  );
}
