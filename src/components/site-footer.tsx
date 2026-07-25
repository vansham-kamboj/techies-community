import { ArrowUpRight } from "lucide-react";

const QUICK_LINKS = [
  "About Us",
  "Community Journey",
  "Events",
  "Connections Hub",
];

const SOCIALS = [
  { label: "Instagram", href: "#", icon: InstagramGlyph },
  { label: "X", href: "#", icon: XGlyph },
  { label: "WhatsApp", href: "#", icon: WhatsAppGlyph },
  { label: "LinkedIn", href: "#", icon: LinkedInGlyph },
];

export function SiteFooter() {
  return (
    <footer className="ft2">
      <div className="ft2-inner">
        <div className="ft2-top">
          {/* Brand + WhatsApp CTA */}
          <div className="ft2-brand">
            <a href="#" aria-label="Techies Community" className="press">
              <Logo />
            </a>

            <p className="ft2-lede">
              For dreamers, builders, and innovators who choose to create
              their own path.
            </p>

            <h3 className="ft2-cta-title">Join Our WhatsApp Community</h3>
            <p className="ft2-lede">
              Connect instantly with dreamers, builders, and innovators
              across our global chapters.
            </p>

            <a href="#" className="press ft2-cta group">
              <span className="ft2-cta-icon">
                <WhatsAppGlyph />
              </span>
              <span>Join WhatsApp Community</span>
              <span className="ft2-cta-arrow transition-transform group-hover:rotate-[45deg] duration-300">
                <ArrowUpRight size={15} strokeWidth={2.5} />
              </span>
            </a>
          </div>

          {/* Link columns */}
          <div className="ft2-cols">
            <div>
              <h4>Quick Links</h4>
              <ul>
                {QUICK_LINKS.map((l) => (
                  <li key={l}>
                    <a href="#">{l}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4>Follow Us</h4>
              <div className="ft2-socials">
                {SOCIALS.map(({ label, href, icon: Icon }) => (
                  <a key={label} href={href} aria-label={label} className="press">
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ft2-divider" />

        <div className="ft2-base">
          <span>© {new Date().getFullYear()} Techies Community. All Rights Reserved.</span>
        </div>
      </div>

      {/* oversized cropped wordmark */}
      <div className="ft2-word" aria-hidden>
        TECHIES
      </div>
    </footer>
  );
}

function Logo() {
  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      <span
        aria-hidden
        style={{
          fontSize: "22px",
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
          fontSize: "22px",
          fontWeight: 700,
          letterSpacing: "-0.03em",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ color: "#ffffff" }}>Techies</span>
        <span style={{ color: "#98a2b3" }}>Community</span>
      </span>
    </span>
  );
}

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.79-1.68-2.09-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.44 2.13 11.91c0 1.87.5 3.62 1.44 5.13L2 22l5.11-1.53a9.86 9.86 0 0 0 4.93 1.32h.01c5.46 0 9.9-4.44 9.9-9.91C21.95 6.44 17.5 2 12.04 2zm0 18.05h-.01a8.14 8.14 0 0 1-4.15-1.14l-.3-.18-3.03.91.91-2.96-.2-.31a8.09 8.09 0 0 1-1.25-4.36c0-4.48 3.65-8.13 8.14-8.13 4.48 0 8.13 3.65 8.13 8.14 0 4.48-3.65 8.13-8.24 8.13z" />
    </svg>
  );
}

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

function XGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden>
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}