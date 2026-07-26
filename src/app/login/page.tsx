"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { FaGoogle } from "react-icons/fa";

function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/profile";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#5ed29c]/5 rounded-full blur-[100px] pointer-events-none" />
      
      <Link href="/" className="absolute top-8 left-8 text-white/50 hover:text-white flex items-center gap-2 text-sm font-display tracking-widest uppercase transition-colors press">
        <ArrowLeft size={14} /> Back to home
      </Link>

      <div className="w-full max-w-md rise" style={{ "--rise-delay": "100ms" } as any}>
        <div className="glass-panel p-10 flex flex-col items-center text-center">
          
          <h1 className="text-2xl font-semibold mb-2">
            <span className="text-white">Techies</span>{" "}
            <span className="text-[#98a2b3]">Community</span>
          </h1>
          <p className="text-white/50 font-display uppercase tracking-widest text-[11px] mb-8">
            Network Passport Access
          </p>

          <button
            onClick={() => signIn("google", { callbackUrl })}
            className="press w-full flex items-center justify-center gap-3 bg-white/[0.05] hover:bg-white/[0.08] text-white border border-white/10 rounded-[12px] py-4 px-6 transition-all"
          >
            <FaGoogle className="text-[#5ed29c]" />
            <span className="font-medium">Continue with Google</span>
          </button>

          <p className="mt-6 text-[13px] text-white/40 max-w-xs leading-relaxed">
            By continuing, you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}
