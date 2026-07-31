"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface SeriesTabsProps {
  slug: string;
  isOrganizer: boolean;
}

export function SeriesTabs({ slug, isOrganizer }: SeriesTabsProps) {
  const pathname = usePathname();

  const tabs = [
    { label: "Overview", href: `/series/${slug}`, show: true },
    { label: "Events", href: `/series/${slug}#events`, show: true },
    { label: "Register", href: `/series/${slug}#register`, show: true },
    { label: "Dashboard", href: `/series/${slug}/dashboard`, show: isOrganizer },
  ].filter((t) => t.show);

  return (
    <div className="sticky top-[72px] md:top-20 z-40 bg-background/80 backdrop-blur-md border-b border-border/40 px-6 mt-16 md:mt-0">
      <div className="flex items-center gap-6 overflow-x-auto no-scrollbar max-w-5xl mx-auto">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || (pathname === `/series/${slug}` && tab.href === `/series/${slug}`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "py-3 text-sm font-medium whitespace-nowrap transition-colors relative",
                isActive ? "text-primary" : "text-foreground/60 hover:text-foreground"
              )}
            >
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
