import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TechPass } from "@/components/techpass";

export default function CreateTechPass() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 bg-background pt-24 pb-16 relative">
        {/* Subtle background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[800px] h-[800px] bg-[#5ed29c]/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-[#5ed29c]/5 rounded-full blur-[120px]" />
        </div>
        
        <div className="relative z-10">
          <TechPass />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
