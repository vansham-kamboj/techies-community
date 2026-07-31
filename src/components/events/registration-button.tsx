"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2, UserPlus } from "lucide-react";

interface RegistrationButtonProps {
  eventId: string;
  isLoggedIn: boolean;
  hasTechpass: boolean;
  registrationStatus: string | null;
  iconOnly?: boolean;
}

export function RegistrationButton({ eventId, isLoggedIn, hasTechpass, registrationStatus, iconOnly = false }: RegistrationButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=/events/${eventId}`);
      return;
    }

    if (!hasTechpass) {
      router.push(`/create?callbackUrl=/events/${eventId}`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/events/${eventId}/registrations`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to register");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error registering");
      setLoading(false);
    }
  };

  if (registrationStatus === "pending") {
    return (
      <div className={`cursor-wait bg-white/[0.06] text-white rounded-full font-semibold text-center border border-white/10 flex items-center justify-center gap-2 ${iconOnly ? 'w-14 h-14 p-0' : 'w-full md:w-auto px-8 py-4 rounded-[16px]'}`}>
        <Loader2 size={20} className="animate-spin text-[#5ed29c]" />
        {!iconOnly && "Pending Approval"}
      </div>
    );
  }

  if (registrationStatus === "checked_in") {
    return (
      <div className="flex flex-col gap-3 w-full md:w-auto">
        {!iconOnly && (
          <div className="bg-[#5ed29c]/10 text-[#5ed29c] px-8 py-3 rounded-[16px] font-semibold text-center border border-[#5ed29c]/30 flex items-center justify-center gap-2">
            <Check size={18} /> Checked In
          </div>
        )}
        <button 
          onClick={() => router.push(`/events/${eventId}/certificate`)}
          className={`cursor-pointer press bg-white text-black font-semibold hover:bg-gray-200 transition-colors shadow-lg flex items-center justify-center gap-2 ${iconOnly ? 'w-14 h-14 p-0 rounded-full' : 'w-full px-8 py-3 rounded-[16px]'}`}
        >
          {iconOnly ? <Check size={20} /> : "View Certificate"}
        </button>
      </div>
    );
  }

  if (registrationStatus === "approved") {
    return (
      <div className={`bg-[#5ed29c]/10 text-[#5ed29c] font-semibold text-center border border-[#5ed29c]/30 flex items-center justify-center gap-2 ${iconOnly ? 'w-14 h-14 p-0 rounded-full' : 'w-full md:w-auto px-8 py-4 rounded-[16px]'}`}>
        <Check size={20} />
        {!iconOnly && "Registered (Approved)"}
      </div>
    );
  }

  if (registrationStatus === "rejected") {
    return (
      <div className={`bg-red-500/10 text-red-400 font-semibold text-center border border-red-500/30 flex items-center justify-center gap-2 ${iconOnly ? 'w-14 h-14 p-0 rounded-full' : 'w-full md:w-auto px-8 py-4 rounded-[16px]'}`}>
        <X size={20} />
        {!iconOnly && "Registration Rejected"}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center md:items-end gap-2">
      <button 
        onClick={handleRegister} 
        disabled={loading}
        title={isLoggedIn && !hasTechpass ? "Requires a TechPass" : "Register Now"}
        className={`cursor-pointer flex items-center justify-center gap-2 press bg-[#5ed29c] text-black font-semibold hover:bg-[#4fd6b0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${iconOnly ? 'w-14 h-14 p-0 rounded-full shadow-[0_10px_40px_rgba(94,210,156,0.3)]' : 'w-full md:w-auto px-8 py-4 rounded-[16px]'}`}
      >
        {loading ? (
          <Loader2 size={20} className="animate-spin" />
        ) : (
          iconOnly ? <UserPlus size={22} /> : "Register Now"
        )}
      </button>
      {!iconOnly && error && <span className="text-red-400 text-sm">{error}</span>}
      {!iconOnly && !isLoggedIn && <span className="text-white/40 text-xs text-center">Login required</span>}
      {!iconOnly && isLoggedIn && !hasTechpass && <span className="text-[#5ed29c] text-xs text-center">Requires a TechPass to register</span>}
    </div>
  );
}
