import { SeriesForm } from "@/components/series/series-form";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EventsHeader } from "@/components/events/events-header";

export default async function CreateSeriesPage() {
  const userId = await getAuthenticatedUserId();
  
  if (!userId) {
    redirect("/login?callbackUrl=/series/create");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <EventsHeader showCreate={false} />
      <main className="flex-1 pt-32 pb-24 bg-[--background]">
        <div className="container mx-auto px-4 max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-8 text-sm">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="mb-10">
          <h1 className="font-heading text-4xl tracking-tight text-white mb-3">
            Create <em className="font-instrument-serif italic text-white/70">Series</em>
          </h1>
          <p className="text-white/50">Set up a new recurring or linked series of events for the Techies community.</p>
        </div>

        <SeriesForm />
      </div>
      </main>
    </div>
  );
}
