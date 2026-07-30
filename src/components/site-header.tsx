"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Menu, X, User } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { FaGoogle } from "react-icons/fa";

export const DEFAULT_LINKS = [
  { name: "Events", href: "/events" },
  { name: "Connections Hub", href: "/connections" }
];

const linkStyle: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 400,
  letterSpacing: "0px",
  whiteSpace: "nowrap",
};

export function SiteHeader({ 
  action, 
  transparentBg = false,
  links = DEFAULT_LINKS,
  logo
}: { 
  action?: React.ReactNode;
  transparentBg?: boolean;
  links?: { name: string, href: string }[];
  logo?: React.ReactNode;
} = {}) {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15 || document.documentElement.scrollTop > 15);
    };
    // Initialize state on mount
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("touchmove", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("touchmove", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* fixed over every section */}
      <header
        className={`site-header-fixed ${transparentBg ? '!bg-transparent !backdrop-filter-none !border-transparent !shadow-none' : ''}`}
        data-scrolled={isScrolled}
      >
        <nav
          className="flex items-center justify-between"
          style={{
            paddingTop: isScrolled ? "14px" : "22px",
            paddingBottom: isScrolled ? "14px" : "22px",
            paddingLeft: "clamp(24px, 4vw, 56px)",
            paddingRight: "clamp(24px, 4vw, 56px)",
            transition: "all 0.3s ease-in-out",
          }}
        >
          <a href="/" aria-label="Techies Community" className="press shrink-0 no-underline">
            {logo || <Logo />}
          </a>

          <ul
            className="hidden items-center md:flex"
            style={{ gap: "48px", listStyle: "none", margin: 0, padding: 0 }}
          >
            {links.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="press block text-white/90 transition-[color,transform] duration-150 hover:text-[#5ed29c] no-underline"
                  style={linkStyle}
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop CTA — customizable via action prop */}
          {action ? (
            <div className="hidden md:flex items-center">{action}</div>
          ) : (
            <a
              href="/create"
              className="press hidden items-center rounded-full bg-white md:inline-flex no-underline group transition-all duration-200 hover:scale-[1.03] hover:-translate-y-[2px] hover:bg-[#f1f5f9] hover:shadow-[0_12px_24px_-10px_rgba(37,211,102,0.4)]"
              style={{
                padding: "4px 4px 4px 18px",
                gap: "10px",
                boxShadow: "inset 0 0 0 1px color-mix(in srgb, #5ed29c 45%, rgba(255, 255, 255, 0.4)), inset 0 1px 2px rgba(255, 255, 255, 0.8), inset 0 -1px 1px rgba(0, 0, 0, 0.3), 0 4px 16px rgba(94, 210, 156, 0.2)",
              }}
            >
              <span
                style={{ fontSize: "14px", fontWeight: 600, color: "#111318" }}
              >
                Claim TechPass
              </span>
              <span
                className="flex items-center justify-center w-[30px] h-[30px] rounded-full bg-[#1c1f26] shrink-0 transition-transform group-hover:-rotate-[45deg] duration-300"
              >
                <ArrowRight size={14} color="#fff" />
              </span>
            </a>
          )}

          {/* Desktop Auth UI */}
          <div className="hidden md:flex items-center ml-6">
            {session ? (
              <div className="relative group">
                <button type="button" className="press flex items-center justify-center w-10 h-10 rounded-full border border-white/10 overflow-hidden hover:border-[#5ed29c]/50 transition-colors cursor-pointer">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-white/60" />
                  )}
                </button>
                <div className="absolute top-full right-0 mt-2 w-40 glass-panel opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col p-2 z-50 shadow-2xl origin-top-right scale-95 group-hover:scale-100">
                  <a href="/profile" className="px-3 py-2 text-[14px] text-white/80 hover:text-white hover:bg-white/5 rounded-md no-underline transition-colors text-left">
                    Open Profile
                  </a>
                  <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-2 text-[14px] text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors mt-1">
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <a href="/login" className="press flex items-center justify-center w-10 h-10 rounded-full border border-white/10 hover:bg-white/5 transition-colors no-underline text-white/80 hover:text-white" aria-label="Login with Google">
                <FaGoogle size={14} />
              </a>
            )}
          </div>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="press text-white md:hidden"
          >
            <Menu className="size-6" />
          </button>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className="fixed inset-0 z-[100] md:hidden pointer-events-none"
        aria-hidden={!open}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-events-auto ${
            open ? "opacity-100" : "opacity-0"
          }`}
          style={{ visibility: open ? "visible" : "hidden" }}
          onClick={() => setOpen(false)}
        />
        
        {/* Drawer Panel */}
        <div
          className={`absolute top-0 left-0 right-0 bg-[#0a0d0c]/95 backdrop-blur-2xl border-b border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-events-auto overflow-hidden ${
            open ? "translate-y-0 shadow-[0_40px_80px_rgba(0,0,0,0.6)]" : "-translate-y-full shadow-none"
          }`}
          style={{ paddingBottom: "32px", borderBottomLeftRadius: "28px", borderBottomRightRadius: "28px" }}
        >
          {/* Internal Header */}
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <a href="#" aria-label="Techies Community" onClick={() => setOpen(false)} className="no-underline shrink-0">
              {logo || <Logo />}
            </a>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="press flex items-center justify-center w-10 h-10 rounded-full bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors border border-white/5"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Mobile Auth Box */}
          <div className="px-5 pt-4">
            {session ? (
              <div className="flex items-center justify-between p-4 glass-panel">
                <div className="flex items-center gap-3">
                  {session.user?.image ? (
                    <img src={session.user.image} alt="Avatar" className="w-10 h-10 rounded-full border border-white/10" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                      <User size={18} className="text-white/60" />
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-white text-sm font-medium">{session.user?.name || "Builder"}</span>
                    <a href="/profile" onClick={() => setOpen(false)} className="text-[#5ed29c] text-xs hover:underline no-underline mt-0.5">View Profile</a>
                  </div>
                </div>
                <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-1.5 text-xs text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-md transition-colors border border-red-500/20">
                  Logout
                </button>
              </div>
            ) : (
              <a href="/login" onClick={() => setOpen(false)} className="press flex items-center justify-center w-full p-4 glass-panel hover:bg-white/[0.06] transition-colors no-underline gap-3">
                <FaGoogle size={16} className="text-white/80" />
                <span className="text-white text-[15px] font-medium tracking-tight">Login to your account</span>
              </a>
            )}
          </div>

          {/* Links list */}
          <nav className="flex flex-col px-5 pt-6 gap-2.5">
            {links.map((link, i) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="press flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] text-white transition-all no-underline group border border-white/[0.02] hover:border-white/[0.08]"
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? "translateY(0)" : "translateY(-15px)",
                  transition: `all 0.4s cubic-bezier(0.23,1,0.32,1) ${0.1 + (i * 0.05)}s`
                }}
              >
                <span className="text-[17px] font-medium tracking-tight group-hover:text-[#5ed29c] transition-colors">{link.name}</span>
                <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[#5ed29c]/20 transition-colors shadow-sm">
                  <ArrowRight className="size-4 text-white/40 group-hover:text-[#5ed29c] transition-colors" />
                </span>
              </a>
            ))}
          </nav>
          
          {/* CTA Box */}
          <div 
            className="px-5 pt-6 mt-4"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "translateY(0)" : "translateY(-15px)",
              transition: `all 0.4s cubic-bezier(0.23,1,0.32,1) ${0.1 + (links.length * 0.05)}s`
            }}
          >
            <div className="p-5 rounded-[24px] bg-gradient-to-br from-[#1a1f1d] to-[#0a0d0c] border border-white/5 shadow-inner">
              {action ? (
                <div onClick={() => setOpen(false)}>{action}</div>
              ) : (
                <>
                  <p className="text-white/60 text-[13.5px] mb-4 leading-relaxed font-medium">Join the most active community of builders and creators.</p>
                  <a
                    href="/create"
                    onClick={() => setOpen(false)}
                    className="press flex items-center justify-center w-full rounded-xl bg-[#5ed29c] hover:bg-[#4bc089] transition-colors text-[#0a0d0c] no-underline"
                    style={{
                      padding: "14px",
                      gap: "10px",
                    }}
                  >
                    <span className="text-[15px] font-bold">Claim TechPass</span>
                    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#0a0d0c]/15">
                      <ArrowRight size={14} color="#000" />
                    </span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Logo() {
  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      <span
        aria-hidden
        style={{
          fontSize: "20px",
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: "#fff",
        }}
      >
        &lt;t&gt;
      </span>
      <span
        style={{
          marginLeft: "8px",
          fontSize: "21px",
          fontWeight: 600,
          letterSpacing: "-0.025em",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ color: "#ffffff" }}>Techies</span>
        <span style={{ color: "#98a2b3", fontWeight: 400, marginLeft: "4px" }}>Community</span>
      </span>
    </span>
  );
}
