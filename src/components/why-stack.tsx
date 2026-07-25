import type { CSSProperties } from "react";
import { LazyVideo } from "@/components/lazy-video";

// palette climbs in solid purplish-blue shades toward the accent
const PANELS = [
  {
    id: "panel-01",
    index: "01",
    label: "Foundation",
    title: "Build Beyond Classrooms",
    body: "Techies helps you learn through real experiences, projects, events, and collaborations that go beyond traditional classroom learning. It's a place to apply your skills, not just study them.",
    bg: "#05120c",
    fg: "#ffffff",
    accent: "#37b075",
    Icon: Chevrons,
  },
  {
    id: "panel-02",
    index: "02",
    label: "Scale",
    title: "Learn Future Skills",
    body: "Explore technologies shaping the future, including AI, automation, web development, startups, design, cybersecurity, and content creation while learning alongside people who share the same ambition.",
    bg: "#081d13",
    fg: "#ffffff",
    accent: "#4bc089",
    Icon: Hexagons,
  },
  {
    id: "panel-03",
    index: "03",
    label: "Flexibility",
    title: "Connect With Builders",
    body: "Meet students, creators, founders, developers, and innovators who are passionate about building something meaningful. Every event and interaction is an opportunity to collaborate and grow your network.",
    bg: "#0a2618",
    fg: "#ffffff",
    accent: "#5ed29c",
    Icon: Petal,
  },
  {
    id: "panel-04",
    index: "04",
    label: "People",
    title: "Create Real Impact",
    body: "Techies was started to give students a place where ideas become projects, learning becomes action, and ambitious people find a community that encourages them to build beyond boundaries.",
    bg: "#0c2e1d",
    fg: "#ffffff",
    accent: "#7eefbd",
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
            color: "#5ed29c",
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
          Why Techies Community<span style={{ color: "#5ed29c" }}>.</span>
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
