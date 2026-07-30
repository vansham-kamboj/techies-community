"use client";

import { SiteHeader } from "@/components/site-header";
import { ScanLine } from "lucide-react";
import React from "react";

export function DashboardHeader({ onScan }: { onScan: () => void }) {
  return (
    <SiteHeader
      action={
        <button
          onClick={onScan}
          className="press btn-primary whitespace-nowrap text-sm flex items-center gap-2"
        >
          <ScanLine size={16} />
          Scan TechPass
        </button>
      }
    />
  );
}
