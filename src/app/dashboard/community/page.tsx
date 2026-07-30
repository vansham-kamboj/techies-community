"use client";

import { Users, UserCheck, Network } from "lucide-react";

export default function DashboardCommunityPage() {
  return (
    <div className="space-y-8">
      <div>
        <span className="font-display text-[11px] uppercase tracking-[0.24em] text-primary opacity-80 mb-3 block">Community</span>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground">
          Community <em>Hub</em>
        </h1>
        <p className="text-foreground/50 mt-2 text-sm">View community members and connections.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="liquid-glass p-6 text-center">
          <Users size={32} className="text-primary mx-auto mb-3 relative z-10" />
          <h3 className="text-2xl font-heading text-foreground relative z-10">—</h3>
          <p className="text-foreground/40 text-sm mt-1 relative z-10">Total Members</p>
        </div>
        <div className="liquid-glass p-6 text-center border-blue-400/20">
          <UserCheck size={32} className="text-blue-400 mx-auto mb-3 relative z-10" />
          <h3 className="text-2xl font-heading text-foreground relative z-10">—</h3>
          <p className="text-foreground/40 text-sm mt-1 relative z-10">Active TechPasses</p>
        </div>
        <div className="liquid-glass p-6 text-center border-orange-400/20">
          <Network size={32} className="text-orange-400 mx-auto mb-3 relative z-10" />
          <h3 className="text-2xl font-heading text-foreground relative z-10">—</h3>
          <p className="text-foreground/40 text-sm mt-1 relative z-10">Connections Made</p>
        </div>
      </div>

      <div className="liquid-glass p-8 text-center">
        <p className="text-foreground/30 relative z-10">Community analytics and member directory coming soon.</p>
      </div>
    </div>
  );
}
