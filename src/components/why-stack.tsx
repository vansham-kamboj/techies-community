import type { CSSProperties } from "react";
import { LazyVideo } from "@/components/lazy-video";

// palette climbs in solid purplish-blue shades toward the accent
const PANELS = [
  {
    id: "panel-01",
    index: "01",
    label: "Foundation",
    title: "Fast. Powerful. Secure.",
    body: "The groundbreaking Techies Community platform powers a network of fast, efficient, highly-optimized learning paths that get you shipping almost instantly. Accompanied by a best-in-class developer experience and suite of tools, we're the platform of choice for builders ready for what's next.",
    bg: "#100b20",
    fg: "#ffffff",
    accent: "#a78bfa",
    Icon: Chevrons,
  },
  {
    id: "panel-02",
    index: "02",
    label: "Scale",
    title: "Infinitely Scalable by Design",
    body: "Techies Community is where big ideas scale with confidence. Whether it's a single project, or launching a fully-customizable curriculum track, we make it easy to scale up — or across — in an interconnected ecosystem.",
    bg: "#181133",
    fg: "#ffffff",
    accent: "#7c3aed",
    Icon: Hexagons,
  },
  {
    id: "panel-03",
    index: "03",
    label: "Flexibility",
    title: "Customizable Tracks",
    body: "Whatever your goal, Techies Community makes launching your own track more accessible, simpler to customize, smoother to maintain and quicker to bring to market. The programme is anchored by a lightning-fast core curriculum and a universe of specialist paths, all natively connected through shared mentorship.",
    bg: "#22164a",
    fg: "#ffffff",
    accent: "#8b5cf6",
    Icon: Petal,
  },
  {
    id: "panel-04",
    index: "04",
    label: "People",
    title: "Global Community",
    body: "Techies Community is more than just a learning platform. It's a global community of builders, creators, and collaborators, all on a mission to drive the adoption of modern engineering practice. No gatekeepers — just an open ecosystem where knowledge is shared and ideas turn into real-world impact.",
    bg: "#2d1c63",
    fg: "#ffffff",
    accent: "#c4b5fd",
    Icon: HalfMoon,
  },
];

const PAGE_BG = "#000000";

// plain mp4 here - four hls.js instances would each own an MSE buffer
const PANEL_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4";

export function WhyStack() {
  return (
    <section
      style={{
        background: PAGE_BG,
        paddingTop: "clamp(72px, 12vh, 160px)",
        paddingLeft: "clamp(16px, 4vw, 56px)",
        paddingRight: "clamp(16px, 4vw, 56px)",
      }}
    >
      <header
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          paddingBottom: "clamp(32px, 5vh, 72px)",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#8b5cf6",
          }}
        >
          Four reasons
        </span>

        <h2
          style={{
            margin: "18px 0 0",
            color: "#ffffff",
            fontWeight: 800,
            textAlign: "right",
            textTransform: "uppercase",
            fontSize: "clamp(1.6rem, 3.6vw, 2.75rem)",
            lineHeight: 1,
            letterSpacing: "-0.035em",
          }}
        >
          Why
          <br />
          Techies Community
          <span style={{ color: "#8b5cf6" }}>.</span>
        </h2>
      </header>

      {PANELS.map((panel, i) => (
        <Panel key={panel.id} panel={panel} index={i} />
      ))}

      <div style={{ height: "40vh" }} />
    </section>
  );
}

function Panel({
  panel,
  index: order,
}: {
  panel: (typeof PANELS)[number];
  index: number;
}) {
  const { id, index, label, title, body, bg, fg, accent, Icon } = panel;

  return (
    <article
      id={id}
      className={`why-panel ${order === PANELS.length - 1 ? "why-panel--last" : ""}`}
      style={
        {
          "--panel-i": order,
          "--accent": accent,
          position: "sticky",
          top: "var(--stack-top, 0px)",
          background: bg,
          color: fg,
        } as CSSProperties
      }
    >
      {/* reflecting top highlight border */}
      <span aria-hidden className="why-reflect-border" />

      {/* light source, top right */}
      <span
        aria-hidden
        className="why-bloom"
        style={{
          background: `radial-gradient(60% 70% at 78% 0%, ${accent}22 0%, transparent 70%)`,
        }}
      />

      <div className="why-grid">
        <div className="why-left">
          <a href={`#${id}`} className="why-head">
            <div className="why-head-main">
              <span className="why-index">{index}</span>
              <h3 style={{ margin: 0, fontSize: "clamp(22px, 3vw, 44px)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
                {title}
              </h3>
            </div>
          </a>
          
          <p className="why-body">{body}</p>
          
          <div style={{ marginTop: "auto", paddingLeft: "clamp(0px, 4.4vw, 68px)", paddingTop: "40px" }}>
             <svg width="14" height="14" viewBox="0 0 24 24" fill={accent}>
               <path d="M12 2L22 20H2L12 2Z" />
             </svg>
          </div>
        </div>

        <div className="why-mark">
           <Icon color="#000000" />
        </div>
      </div>
    </article>
  );
}

function Chevrons({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" fill={color}>
      <path d="M4 4 L44 50 L4 96 L34 96 L74 50 L34 4 Z" />
      <path d="M50 4 L90 50 L50 96 L80 96 L120 50 L80 4 Z" />
    </svg>
  );
}

function Hexagons({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" fill={color}>
      <path d="M22 4 H98 L120 26 Q60 62 0 26 Z" />
      <path d="M0 74 Q60 38 120 74 L98 96 H22 Z" />
    </svg>
  );
}

function Petal({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" fill={color}>
      <path d="M46 0 H0 V46 Q46 46 46 0 Z" />
      <path d="M54 0 Q54 46 100 46 V0 Z" />
      <path d="M0 54 V100 H46 Q46 54 0 54 Z" />
      <path d="M100 54 Q54 54 54 100 H100 Z" />
    </svg>
  );
}

function HalfMoon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 110 100" width="100%" height="100%" fill={color}>
      <path d="M52 0 A50 50 0 0 0 52 100 Z" />
      <path d="M60 0 H70 A40 50 0 0 1 70 100 H60 Z" />
    </svg>
  );
}
