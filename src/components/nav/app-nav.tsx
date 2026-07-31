"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { User, Menu, X } from "lucide-react";
import { FaGoogle } from "react-icons/fa";
import { useState, useEffect } from "react";
import { navZones } from "./nav-config";

export function AppNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15 || document.documentElement.scrollTop > 15);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentZone = navZones.find(z => z.match(pathname)) || navZones[navZones.length - 1];

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-[60] transition-all duration-300 ${isScrolled ? 'bg-[#0a0d0c]/80 backdrop-blur-md border-b border-white/10 shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <nav className="flex items-center justify-between px-6 md:px-12 max-w-[1600px] mx-auto">
          {/* Left: Logo */}
          <Link href="/" className="press shrink-0 no-underline" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          {/* Middle: Zone Links (Desktop) */}
          <ul className="hidden md:flex items-center gap-10 absolute left-1/2 -translate-x-1/2 m-0 p-0 list-none">
            {currentZone.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`press block text-[15px] font-medium transition-[color,transform] duration-150 no-underline whitespace-nowrap ${pathname === link.href ? 'text-[#5ed29c]' : 'text-white/80 hover:text-[#5ed29c]'}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right: Auth / Menu */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center">
              {session ? (
                <div className="relative group">
                  <button type="button" className="press flex items-center justify-center w-10 h-10 rounded-full border border-white/10 overflow-hidden hover:border-[#5ed29c]/50 transition-colors cursor-pointer">
                    {session.user?.image ? (
                      <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User size={18} className="text-white/60" />
                    )}
                  </button>
                  <div className="absolute top-full right-0 mt-2 w-40 glass-panel opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col p-2 z-50 shadow-2xl origin-top-right scale-95 group-hover:scale-100 rounded-xl bg-[#0a0d0c] border border-white/10">
                    <Link href="/profile" className="px-3 py-2 text-[14px] text-white/80 hover:text-white hover:bg-white/5 rounded-md no-underline transition-colors text-left">
                      Open Profile
                    </Link>
                    <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-2 text-[14px] text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors mt-1">
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <Link href="/login" className="press flex items-center justify-center w-10 h-10 rounded-full border border-white/10 hover:bg-white/5 transition-colors no-underline text-white/80 hover:text-white" aria-label="Login">
                  <FaGoogle size={14} />
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="press text-white md:hidden p-1"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer (simplified) */}
      {open && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)}>
          <div 
            className="absolute top-0 left-0 right-0 bg-[#0a0d0c] border-b border-white/10 p-6 shadow-2xl rounded-b-3xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8">
              <Logo />
              <button onClick={() => setOpen(false)} className="p-2 text-white/60 hover:text-white rounded-full bg-white/5">
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-4 mb-8">
              {currentZone.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`text-lg font-medium p-4 rounded-xl ${pathname === link.href ? 'bg-[#5ed29c]/10 text-[#5ed29c]' : 'bg-white/5 text-white/80'}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {session ? (
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="Avatar" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"><User size={18} className="text-white/60" /></div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white">{session.user?.name || "Builder"}</span>
                    <Link href="/profile" onClick={() => setOpen(false)} className="text-[#5ed29c] text-xs">View Profile</Link>
                  </div>
                </div>
                <button onClick={() => signOut({ callbackUrl: "/" })} className="text-xs text-red-400">Logout</button>
              </div>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="flex items-center justify-center w-full p-4 bg-white/5 rounded-xl gap-3 text-white">
                <FaGoogle size={16} />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Logo() {
  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      <span aria-hidden style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "-0.04em", color: "#fff" }}>
        &lt;t&gt;
      </span>
      <span style={{ marginLeft: "8px", fontSize: "21px", fontWeight: 600, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
        <span style={{ color: "#ffffff" }}>Techies</span>
        <span style={{ color: "#98a2b3", fontWeight: 400, marginLeft: "4px" }}>Community</span>
      </span>
    </span>
  );
}
