import React from "react";
import Link from "next/link";
import { TechPassCard } from "./techpass-card";
import { ArrowRight } from "lucide-react";

export function TechPassShowcase() {
  const dummyData = {
    techpassId: "TECH-DUMMY",
    name: "Alex Vance",
    designation: "AI & Systems Architect",
    organization: "Stanford University",
    expertise: ["AI", "Web Architecture", "UI/UX", "Startups"],
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    whatsapp: "",
    email: "alex@vance.ai",
    createdAt: new Date().toISOString(),
  };

  return (
    <div className="flex flex-col lg:flex-row gap-16 items-center w-full max-w-6xl mx-auto py-16 px-6">
      <div className="flex-1 space-y-8 text-center lg:text-left rise">
        <h2 
          className="text-4xl md:text-5xl font-extrabold uppercase text-white tracking-tight leading-[1.1]"
          style={{ letterSpacing: "-0.02em" }}
        >
          Your identity in the <br className="hidden lg:block" />
          <span className="text-[#5ed29c]">Techies Network</span>
        </h2>
        <p className="text-white/60 text-[15px] max-w-lg mx-auto lg:mx-0 leading-relaxed">
          Create your personalized TechPass card. Share your expertise, connect with others offline, and keep all your professional links in one beautiful place.
        </p>
        <Link 
          href="/create"
          className="press inline-flex items-center rounded-full bg-white no-underline group transition-all duration-200 hover:scale-[1.03] hover:-translate-y-[2px] hover:bg-[#f1f5f9] hover:shadow-[0_12px_24px_-10px_rgba(37,211,102,0.4)]"
          style={{
            padding: "4px 4px 4px 18px",
            gap: "10px",
            boxShadow: "inset 0 0 0 1px color-mix(in srgb, #5ed29c 45%, rgba(255, 255, 255, 0.4)), inset 0 1px 2px rgba(255, 255, 255, 0.8), inset 0 -1px 1px rgba(0, 0, 0, 0.3), 0 4px 16px rgba(94, 210, 156, 0.2)",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600, color: "#111318" }}>
            Claim TechPass
          </span>
          <span className="flex items-center justify-center w-[30px] h-[30px] rounded-full bg-[#1c1f26] shrink-0 transition-transform group-hover:-rotate-[45deg] duration-300">
            <ArrowRight size={14} color="#fff" />
          </span>
        </Link>
      </div>
      
      <div className="flex-1 flex justify-center lg:justify-end w-full rise" style={{ "--rise-delay": "200ms" } as any}>
        <div style={{ perspective: "1000px" }} className="pointer-events-none">
          <div className="animate-float-3d">
            <TechPassCard
              styleId="silver"
              avatar={null}
              passId={dummyData.techpassId}
              name={dummyData.name}
              role={dummyData.designation}
              org={dummyData.organization}
              tags={dummyData.expertise}
              github={dummyData.github}
              linkedin={dummyData.linkedin}
              instagram={dummyData.instagram}
              issued={new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              isFormValid={true}
              techPassData={dummyData}
              secureId={1234}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
