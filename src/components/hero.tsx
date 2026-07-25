import { HlsVideo } from "@/components/hls-video";

const STREAM =
  "https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8";

export function Hero() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#000000]">
      {/* bg video */}
      <HlsVideo
        src={STREAM}
        className="absolute inset-0 size-full object-contain object-center"
      />

      {/* readability gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#000000] via-[#000000]/35 via-35% to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/85 via-[#000000]/15 via-30% to-transparent" />

      {/* grid lines */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        {["25%", "50%", "75%"].map((left) => (
          <div
            key={left}
            style={{ left }}
            className="absolute inset-y-0 w-px bg-white/10"
          />
        ))}
      </div>

      {/* inline layout: the tailwind equivalents kept getting dropped here */}
      <div
        className="relative z-10"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          minHeight: "100vh",
          paddingTop: "40px",
          paddingBottom: "64px",
          /* Inline, not px-6/lg:px-10 — those were being dropped and the text
             sat flush against the viewport edge. */
          paddingLeft: "clamp(24px, 4vw, 56px)",
          paddingRight: "clamp(24px, 4vw, 56px)",
        }}
      >
        <div>
          <p
            className="rise font-display font-bold uppercase text-[#8b5cf6]"
            style={
              {
                "--rise-delay": "380ms",
                fontSize: "10px",
                letterSpacing: "0.15em",
              } as React.CSSProperties
            }
          >
            Career-Ready Curriculum
          </p>

          <h1
            className="rise font-extrabold uppercase text-white"
            style={
              {
                "--rise-delay": "440ms",
                marginTop: "26px",
                fontSize: "clamp(2.25rem, 7.5vw, 4.5rem)",
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
              } as React.CSSProperties
            }
          >
            Build Beyond <br className="hidden sm:block" />
            boundaries
          </h1>

          <p
            className="rise text-white/70"
            style={
              {
                "--rise-delay": "500ms",
                marginTop: "0px",
                /* ~640px fits the copy in two lines at 13px; 420px broke it
                   into three. */
                maxWidth: "640px",
                fontSize: "13px",
                lineHeight: 1.8,
              } as React.CSSProperties
            }
          >
            For dreamers, builders, and innovators who choose to create their own path.
          </p>
        </div>
      </div>
    </section>
  );
}
