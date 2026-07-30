"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";

export function EventsNavbar({ children }: { children?: React.ReactNode }) {
  const router = useRouter();

  return (
    <div className="sticky top-[90px] z-40 w-full mb-12 flex justify-center px-4">
      <div className="w-full max-w-6xl bg-[#0a0d0c]/60 backdrop-blur-xl border border-white/10 rounded-[24px] md:rounded-full py-2 px-3 md:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-0">
        <div className="flex items-center gap-2 mr-4">
          <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-white/10 transition text-white/70 hover:text-white" aria-label="Go back">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => router.forward()} className="p-2 rounded-full hover:bg-white/10 transition text-white/70 hover:text-white" aria-label="Go forward">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex items-center gap-4 flex-1 justify-between overflow-x-auto no-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
}
