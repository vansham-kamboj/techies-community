"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

const ITEMS = [
  {
    q: "What is Techies Community?",
    a: "Techies Community is a student-driven community for builders, creators, and innovators who want to learn, collaborate, and build projects in technology, AI, startups, and content creation.",
  },
  {
    q: "Who can join Techies?",
    a: "Anyone passionate about technology and innovation can join, whether you're a beginner exploring your interests or an experienced builder looking to connect with others.",
  },
  {
    q: "Do I need coding experience?",
    a: "Not at all. Many members begin with little or no technical experience. The community welcomes learners at every stage and encourages continuous growth through collaboration.",
  },
  {
    q: "What topics does Techies cover?",
    a: "We explore coding, AI, automation, web development, cybersecurity, startups, UI/UX, content creation, productivity, and emerging technologies through events and workshops.",
  },
  {
    q: "Is there any membership fee?",
    a: "No. Joining the Techies Community is completely free. Some specialised workshops or premium events may have separate registration fees, but the community itself is open to everyone.",
  },
  {
    q: "What kind of events do you organize?",
    a: "We organize workshops, speaker sessions, networking meetups, hackathon-related events, AI labs, hands-on learning sessions, and community discussions focused on practical skills.",
  },
  {
    q: "Can I become a speaker or mentor?",
    a: "Absolutely. If you have experience or knowledge you'd like to share, we're always open to collaborating with community members as speakers, mentors, or workshop hosts.",
  },
  {
    q: "How can I stay updated?",
    a: "Join our WhatsApp community and follow our social media channels to receive announcements about upcoming events, workshops, collaborations, and opportunities.",
  },
  {
    q: "What is TechPass?",
    a: "TechPass is your digital community identity card. It showcases your profile, expertise, social links, and contact information, making it easy to connect with other members during events and meetups.",
  },
  {
    q: "Why should I join Techies instead of other communities?",
    a: "Techies focuses on doing, not just discussing. Our goal is to create an environment where students learn practical skills, build meaningful projects, meet ambitious people, and grow together while choosing a path beyond the ordinary.",
  },
];

export function Faq() {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="faq">
      <div className="faq-cols">
        <div className="faq-aside">
          <span className="faq-pill">FAQ</span>
          <h2>
            Frequently asked
            <br />
            questions<span style={{ color: "#5ed29c" }}>.</span>
          </h2>
          <p>
            Still stuck? Ask in the open — every question gets answered in the
            public channel, so the next person finds it too.
          </p>
          <a href="#" className="faq-link">
            Talk to the community →
          </a>
        </div>

        <ul className="faq-list">
          {ITEMS.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="faq-item" data-open={isOpen}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-panel-${i}`}
                    id={`${uid}-trigger-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{item.q}</span>
                    <Plus size={17} aria-hidden />
                  </button>
                </h3>

                {/* 0fr -> 1fr animates height; visibility keeps it out of
                    the a11y tree without killing the transition */}
                <div
                  className="faq-panel"
                  id={`${uid}-panel-${i}`}
                  role="region"
                  aria-labelledby={`${uid}-trigger-${i}`}
                >
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
