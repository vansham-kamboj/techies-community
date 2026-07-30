"use client";

import { SiteHeader } from "@/components/site-header";
import Link from "next/link";
import { Plus, Layers } from "lucide-react";
import React from "react";

export function EventsHeader({ showCreate }: { showCreate: boolean }) {
  return (
    <SiteHeader
      transparentBg={true}
      logo={
        <span style={{ display: "flex", alignItems: "center" }}>
          <span aria-hidden style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "-0.04em", color: "#fff" }}>&lt;t&gt;</span>
          <span style={{ marginLeft: "8px", fontSize: "21px", fontWeight: 600, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
            <span style={{ color: "#ffffff" }}>Techies</span>
            <span style={{ color: "#5ed29c", fontWeight: 400, marginLeft: "4px" }}>Events</span>
          </span>
        </span>
      }
      links={[
        { name: "Events", href: "/events" },
        ...(showCreate ? [{ name: "Manage Dashboard", href: "/dashboard" }] : [])
      ]}
      action={
        showCreate ? (
          <div className="flex items-center gap-3">
            <Link
              href="/series/create"
              className="press flex items-center gap-2 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 transition-colors text-sm whitespace-nowrap"
            >
              <Layers size={14} />
              Create Series
            </Link>
            <Link
              href="/events/create"
              className="press flex items-center gap-2 px-4 py-2 bg-transparent text-white font-medium rounded-[12px] border border-white/20 hover:border-white/40 hover:bg-white/5 transition-colors whitespace-nowrap text-sm"
            >
              <Plus size={16} />
              Create Event
            </Link>
          </div>
        ) : undefined
      }
    />
  );
}
