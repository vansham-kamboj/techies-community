"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Loader2 } from "lucide-react";

export function SeriesRegistrationButton({ 
  slug, 
  isLoggedIn, 
  hasTechpass, 
  isRegistered 
}: { 
  slug: string;
  isLoggedIn: boolean;
  hasTechpass: boolean;
  isRegistered: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isLoggedIn) {
    return (
      <button 
        onClick={() => router.push(`/login?callbackUrl=/series/${slug}`)}
        className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all press"
      >
        Sign in to Register
      </button>
    );
  }

  if (!hasTechpass) {
    return (
      <button 
        onClick={() => router.push(`/create?callbackUrl=/series/${slug}`)}
        className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all press"
      >
        Create TechPass to Register
      </button>
    );
  }

  if (isRegistered) {
    return (
      <div className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 border border-primary/20 px-8 py-4 text-sm font-semibold text-primary">
        <CheckCircle size={18} /> You are registered for this series
      </div>
    );
  }

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/series/${slug}/registrations`, {
        method: "POST"
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || "Failed to register");
      } else {
        alert("Successfully registered for the entire series!");
        router.refresh();
      }
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleRegister}
      disabled={loading}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all press disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : "Register for Entire Series"}
    </button>
  );
}
