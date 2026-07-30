"use client";

import { Users, Calendar, Network, TrendingUp, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function DashboardOverview() {
  const [metrics, setMetrics] = useState({
    totalAttendees: 0,
    activeEvents: 0,
    networkConnections: 0,
    avgTurnout: 0,
    pendingApprovals: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverview() {
      try {
        const res = await fetch('/api/dashboard/overview');
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchOverview();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-3 block">Dashboard</span>
          <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground">
            Welcome <em>Back</em>
          </h1>
          <p className="text-foreground/50 mt-2 text-sm">Your organizer command center.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/events/create" className="press btn-primary text-sm bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-[12px] font-medium transition-colors">
            + Create Event
          </Link>
          <Link href="/series/create" className="press px-4 py-2.5 bg-foreground/5 hover:bg-foreground/10 text-foreground font-medium rounded-[12px] border border-border transition-colors text-sm">
            + Create Series
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="liquid-glass p-5 flex items-center justify-between">
          <h2 className="font-heading text-4xl text-foreground relative z-10">{loading ? "-" : metrics.totalAttendees}</h2>
          <p className="text-foreground/50 text-sm font-medium text-right leading-tight relative z-10">Approved<br/>Attendees</p>
        </div>
        <div className="liquid-glass p-5 flex items-center justify-between border-primary/20">
          <h2 className="font-heading text-4xl text-primary relative z-10">{loading ? "-" : metrics.activeEvents}</h2>
          <p className="text-primary/80 text-sm font-medium text-right leading-tight relative z-10">Active<br/>Events</p>
        </div>
        <div className="liquid-glass p-5 flex items-center justify-between border-blue-400/20">
          <h2 className="font-heading text-4xl text-blue-400 relative z-10">{loading ? "-" : metrics.networkConnections}</h2>
          <p className="text-blue-400/80 text-sm font-medium text-right leading-tight relative z-10">Network<br/>Connections</p>
        </div>
        <div className="liquid-glass p-5 flex items-center justify-between">
          <h2 className="font-heading text-4xl text-foreground relative z-10">{loading ? "-" : `${metrics.avgTurnout}%`}</h2>
          <p className="text-foreground/50 text-sm font-medium text-right leading-tight relative z-10">Avg<br/>Turnout</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analytics placeholder */}
        <div className="lg:col-span-2 liquid-glass p-6">
          <h3 className="text-lg font-medium text-foreground mb-4 relative z-10">Registration Analytics</h3>
          <div className="flex flex-col items-center justify-center h-[300px] text-foreground/20 border border-dashed border-border rounded-[16px] relative z-10">
            <TrendingUp size={48} className="mb-4 opacity-50" />
            <p className="text-sm">Analytics chart coming soon</p>
          </div>
        </div>

        {/* Sidebar cards */}
        <div className="space-y-6">
          <div className="liquid-glass p-6">
            <h3 className="text-lg font-medium text-foreground mb-4 flex items-center justify-between relative z-10">
              Pending Approvals
              {metrics.pendingApprovals > 0 && (
                <span className="bg-orange-500/20 text-orange-400 text-xs px-2.5 py-1 rounded-full font-bold">{metrics.pendingApprovals}</span>
              )}
            </h3>
            <div className="relative z-10">
              {metrics.pendingApprovals === 0 ? (
                <div className="text-sm text-foreground/50 flex items-center gap-2">
                  <CheckCircle size={14} className="text-primary" /> All caught up!
                </div>
              ) : (
                <div className="text-sm text-orange-400/80 bg-orange-500/10 p-3 rounded-[10px] border border-orange-500/20 flex items-center gap-3">
                  <Clock size={16} />
                  {metrics.pendingApprovals} registration(s) awaiting approval.
                </div>
              )}
            </div>
          </div>

          <div className="liquid-glass p-6">
            <h3 className="text-lg font-medium text-foreground mb-4 relative z-10">Quick Actions</h3>
            <div className="space-y-2 relative z-10">
              <Link href="/events/create" className="block p-3 rounded-[10px] hover:bg-foreground/5 transition-colors text-sm text-foreground/70 hover:text-foreground">
                + Draft New Event
              </Link>
              <Link href="/series/create" className="block p-3 rounded-[10px] hover:bg-foreground/5 transition-colors text-sm text-foreground/70 hover:text-foreground">
                + Draft New Series
              </Link>
              <Link href="/dashboard/events" className="block p-3 rounded-[10px] hover:bg-foreground/5 transition-colors text-sm text-foreground/70 hover:text-foreground">
                → Manage Events
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
