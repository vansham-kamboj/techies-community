"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { ArrowRight } from "lucide-react";

import autonomy from "@/assets/build/autonomy.png";
import matrix from "@/assets/build/matrix.png";
import architecture from "@/assets/build/architecture.png";
import opensource from "@/assets/build/opensource.png";
import agency from "@/assets/build/agency.png";

const CARDS = [
  {
    title: "AI Agent Lab",
    body: "A whole series of sessions on AI agents, how to create workflows which help in growing businesses, and help personal repetitive tasks to automate.",
    meta: "AI & Automation",
    img: autonomy as StaticImageData,
  },
  {
    title: "Startup: Plan It, Live It, Scale It",
    body: "Covered everything about startups, how to find an idea, how to represent that idea to VCs, planning & funding, scaling, product development, and market strategy.",
    meta: "Startups",
    img: matrix as StaticImageData,
  },
  {
    title: "Journey to Placement",
    body: "Covered everything around placements, how to crack interviews, and how to find jobs.",
    meta: "Career",
    img: architecture as StaticImageData,
  },
  {
    title: "Freedom to Freelance",
    body: "Covered everything about freelancing, how to start, the required skills, how to find clients, and how to impress them.",
    meta: "Freelance",
    img: opensource as StaticImageData,
  },
  {
    title: "Let's Crack Hackathon",
    body: "Covered everything about hackathons, how to participate, basic skills required, and when to participate.",
    meta: "Hackathons",
    img: agency as StaticImageData,
  }
];

// per-frame easing factor for the rail
const EASE = 0.12;

export function BuildSection() {
  const outer = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const o = outer.current;
    const v = viewport.current;
    const t = track.current;
    if (!o || !v || !t) return;

    // no scroll-jacking for reduced-motion users or mobile screens
    const optOut = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (optOut.matches || window.innerWidth < 900) {
      o.dataset.reduced = "true";
      o.style.height = "auto";
      return;
    }

    let raf = 0;
    let current = 0;
    let target = 0;
    let max = 0;

    const measure = () => {
      // measured against the rail's viewport, not the window
      max = Math.max(0, t.scrollWidth - v.clientWidth);
      o.style.height = `${window.innerHeight + max}px`;
    };

    const compute = () => {
      const total = o.offsetHeight - window.innerHeight;
      target =
        total > 0
          ? Math.min(1, Math.max(0, -o.getBoundingClientRect().top / total)) *
            max
          : 0;
    };

    const tick = () => {
      current += (target - current) * EASE;
      if (Math.abs(target - current) < 0.08) current = target;
      t.style.transform = `translate3d(${-current}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };

    measure();
    compute();
    raf = requestAnimationFrame(tick);

    const onScroll = () => compute();
    const onResize = () => {
      measure();
      compute();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section id="events" className="build" ref={outer}>
      {/* pinned while the rail pans */}
      <div className="build-pin">
        <div className="build-head">
          <Mark />
          <h2 className="build-title">
            Where dreamers, builders &amp; innovators
            <br />
            shape what&rsquo;s next
            <span style={{ color: "#5ed29c" }}>.</span>
          </h2>
        </div>

        <hr className="build-rule" />

        <div className="build-cols">
          <div className="build-intro">
            <span className="build-pill">About Techies</span>
            <p>
              We are not a traditional student club or a passive study group.
              Techies Community is an autonomous engineering ecosystem built for
              creators who choose to forge their own paths. Here, we design,
              code, and scale breakthrough zero-to-one technologies across
              global domains.
            </p>
          </div>

          <div className="build-viewport" ref={viewport}>
            <div className="build-rail-track" ref={track}>
              {CARDS.map((card) => (
                <article key={card.title} className="build-card">
                  <span aria-hidden className="build-thumb">
                    <Image
                      src={card.img}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 78vw, 320px"
                      placeholder="blur"
                    />
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <span className="build-meta">{card.meta}</span>
                  <a href="#" className="build-more">
                    Learn More
                    <ArrowRight size={15} />
                  </a>
                </article>
              ))}

              <article className="build-card build-card--plain">
                <h3>
                  Learn more about
                  <br />
                  Techies Community
                </h3>
                <a href="#" className="build-more">
                  Explore
                  <ArrowRight size={15} />
                </a>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Mark() {
  return (
    <svg
      className="build-mark"
      viewBox="0 0 120 120"
      fill="currentColor"
      aria-hidden
    >
      <path d="M52 0 H68 V44 H120 V60 H68 V120 H52 V60 H0 V44 H52 Z" />
    </svg>
  );
}
