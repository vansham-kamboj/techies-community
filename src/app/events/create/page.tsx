import { EventForm } from "@/components/events/event-form";
import { getAuthenticatedUserId } from "@/lib/auth-helpers";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import Link from "next/link";

export default async function CreateEventPage() {
  const userId = await getAuthenticatedUserId();
  
  if (!userId) {
    redirect("/login?callbackUrl=/events/create");
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 bg-[--background] text-white pt-28 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href="/events" className="text-white/50 hover:text-white transition-colors text-sm rise">
            ← Back to Events
          </Link>

          <div className="mt-8 mb-10 rise" style={{ "--rise-delay": "100ms" } as any}>
            <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-3">
              Create <em>Event</em>
            </h1>
            <p className="text-white/50">Set up a new experience for the Techies community.</p>
          </div>

          <div className="rise" style={{ "--rise-delay": "200ms" } as any}>
            <EventForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
