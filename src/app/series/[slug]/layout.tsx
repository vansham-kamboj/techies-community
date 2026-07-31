import { SeriesService } from "@/lib/services/series.service";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { SeriesTabs } from "@/components/series/series-tabs";
import { SiteFooter } from "@/components/site-footer";
import { ReactNode } from "react";

export default async function SeriesLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const userId = await getAuthenticatedUserId();

  let isOrganizer = false;

  if (userId) {
    const series = await SeriesService.getSeriesBySlug(slug);
    if (series && userId === series.organizerId) {
      isOrganizer = true;
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="pt-24 pb-2">
        <SeriesTabs slug={slug} isOrganizer={isOrganizer} />
      </div>
      <main className="flex-1 px-6 pb-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
