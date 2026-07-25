"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";

const LINKS = [
  { name: "TechPass", href: "/#techpass" },
  { name: "Events", href: "/#events" },
  { name: "Connections Hub", href: "/connections" },
  { name: "Contact Us", href: "/#contact" }
];

const linkStyle: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 400,
  letterSpacing: "0px",
  whiteSpace: "nowrap",
};

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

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
        className="site-header-fixed"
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
          <a href="#" aria-label="Techies Community" className="press shrink-0 no-underline">
            <Logo />
          </a>

          <ul
            className="hidden items-center md:flex"
            style={{ gap: "48px", listStyle: "none", margin: 0, padding: 0 }}
          >
            {LINKS.map((link) => (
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

          <a
            href="#"
            className="press hidden items-center rounded-full bg-white md:inline-flex no-underline"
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
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                background: "#1c1f26",
              }}
            >
              <ArrowRight size={14} color="#fff" />
            </span>
          </a>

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

      {/* kept mounted so it can animate out */}
      <div
        inert={!open}
        aria-hidden={!open}
        data-open={open}
        className="invisible fixed inset-0 z-50 bg-[#0a0816] opacity-0 transition-[opacity,visibility] duration-200 data-[open=true]:visible data-[open=true]:opacity-100 md:hidden"
      >
        <div
          className="flex items-center justify-between px-6"
          style={{ paddingTop: "22px", paddingBottom: "22px" }}
        >
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="press text-white"
          >
            <X className="size-6" />
          </button>
        </div>

        <ul className="mt-10 flex flex-col gap-7 px-6 list-none p-0">
          {LINKS.map((link) => (
            <li key={link.name}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="press block text-white/90 transition-colors hover:text-[#5ed29c] no-underline"
                style={{ fontSize: "22px", fontWeight: 400 }}
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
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
