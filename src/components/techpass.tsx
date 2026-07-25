"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
// lucide v1 has no brand glyphs, so these stand in
import {
  Check,
  Download,
  Briefcase,
  Camera,
  Code2,
  Plus,
  Share2,
  Shield,
  Sparkles,
  Upload,
  X,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

const QUICK_TAGS = [
  "AI",
  "Web",
  "UI/UX",
  "Startup",
  "Content",
  "Rust",
  "Cyber",
  "Cloud",
];

const STYLES = [
  { id: "silver", label: "Silver Glass" },
  { id: "pure", label: "Pure Glass" },
  { id: "frosted", label: "Dark Frosted" },
  { id: "platinum", label: "Platinum Ring" },
] as const;

type StyleId = (typeof STYLES)[number]["id"];

const MAX_TAGS = 6;

// Decorative matrix function removed as we now use real QR codes

export function TechPass() {
  const uid = useId();
  const [name, setName] = useState("Alex Vance");
  const [role, setRole] = useState("AI & Systems Architect");
  const [org, setOrg] = useState("Stanford University");
  const [tags, setTags] = useState<string[]>([
    "AI",
    "Web Architecture",
    "UI/UX",
    "Startups",
  ]);
  const [draft, setDraft] = useState("");
  const [instagram, setInstagram] = useState("https://instagram.com");
  const [linkedin, setLinkedin] = useState("https://linkedin.com");
  const [github, setGithub] = useState("https://github.com");
  const [whatsapp, setWhatsapp] = useState("14155552671");
  const [email, setEmail] = useState("alex@vance.ai");
  const [style, setStyle] = useState<StyleId>("silver");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  // revoke blob urls or they leak
  useEffect(() => {
    return () => {
      if (avatar) URL.revokeObjectURL(avatar);
    };
  }, [avatar]);

  const [passId, setPassId] = useState<string>("TECH-...");
  const [createdAt, setCreatedAt] = useState<string>("");

  useEffect(() => {
    let id = localStorage.getItem("techpassId");
    if (!id) {
      id = `TECH-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem("techpassId", id);
    }
    setPassId(id);

    let date = localStorage.getItem("techpassCreatedAt");
    if (!date) {
      date = new Date().toISOString();
      localStorage.setItem("techpassCreatedAt", date);
    }
    setCreatedAt(date);
  }, []);

  const techPassData = useMemo(() => {
    const cleanIg = instagram.trim() === "https://instagram.com" ? "" : instagram.trim();
    const cleanLi = linkedin.trim() === "https://linkedin.com" ? "" : linkedin.trim();
    const cleanGh = github.trim() === "https://github.com" ? "" : github.trim();

    return {
      techpassId: passId,
      name: name.trim(),
      designation: role.trim(),
      organization: org.trim(),
      expertise: tags,
      instagram: cleanIg,
      linkedin: cleanLi,
      github: cleanGh,
      whatsapp: whatsapp.replace(/[^0-9+]/g, ''),
      email: email.trim(),
      createdAt: createdAt || new Date().toISOString()
    };
  }, [passId, name, role, org, tags, instagram, linkedin, github, whatsapp, email, createdAt]);

  const isFormValid = !!(techPassData.name && techPassData.designation && techPassData.organization);

  const issued = useMemo(
    () =>
      new Date()
        .toLocaleDateString("en-US", { month: "short", year: "numeric" })
        .toUpperCase(),
    [],
  );

  function addTag(value: string) {
    const v = value.trim().replace(/^#/, "");
    if (!v || tags.length >= MAX_TAGS) return;
    if (tags.some((t) => t.toLowerCase() === v.toLowerCase())) return;
    setTags([...tags, v]);
    setDraft("");
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (avatar) URL.revokeObjectURL(avatar);
    setAvatar(URL.createObjectURL(file));
  }

  async function share() {
    const text = `${name} — ${role} @ ${org} · ${passId}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function downloadPng() {
    if (!cardRef.current) return;
    try {
      // Small delay to ensure styles/fonts are loaded if needed, 
      // though html-to-image handles it reasonably well.
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${name.replace(/\s+/g, "_")}_TechPass.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image", err);
    }
  }

  async function downloadPdf() {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const img = new window.Image();
      img.src = dataUrl;
      img.onload = () => {
        const doc = new jsPDF({
          orientation: img.width > img.height ? "landscape" : "portrait",
          unit: "px",
          format: [img.width, img.height],
        });
        doc.addImage(dataUrl, "PNG", 0, 0, img.width, img.height);
        doc.save(`${name.replace(/\s+/g, "_")}_TechPass.pdf`);
      };
    } catch (err) {
      console.error("Failed to generate PDF", err);
    }
  }

  function generateNewId() {
    const id = `TECH-${Math.floor(1000 + Math.random() * 9000)}`;
    setPassId(id);
    localStorage.setItem("techpassId", id);
    const date = new Date().toISOString();
    setCreatedAt(date);
    localStorage.setItem("techpassCreatedAt", date);
  }

  const handleSpotlight = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--x', `${e.clientX - rect.left}px`);
    target.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="techpass" className="tp">
      <header className="tp-head">
        <span className="tp-pill">
          <Sparkles size={12} /> Your digital identity
        </span>
        <h2 className="tp-title">
          Forge Your <span>TechPass</span>
        </h2>
        <p className="tp-sub">
          Create your digital credential for our society of builders. All
          processing runs 100% locally in your browser — zero tracking, zero
          database.
        </p>
      </header>

      <div className="tp-cols">
        <div className="tp-panel spotlight-card" onMouseMove={handleSpotlight}>
          <div className="tp-panel-head">
            <h3>
              <Sparkles size={15} /> Identity Configuration
            </h3>
            <span className="tp-chip flex items-center gap-1.5">
              {passId}
              <button
                type="button"
                onClick={generateNewId}
                className="hover:text-white transition-colors flex items-center"
                aria-label="Regenerate ID"
              >
                <RefreshCw size={12} />
              </button>
            </span>
          </div>

          <label className="tp-label">Builder profile avatar</label>
          <div className="tp-avatar-row">
            <span className="tp-avatar">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" />
              ) : (
                (name.trim()[0] ?? "A").toUpperCase()
              )}
            </span>
            <button
              type="button"
              className="tp-btn"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={14} /> Upload photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={onFile}
            />
          </div>

          <div className="tp-grid2">
            <Field
              id={`${uid}-name`}
              label="Full name"
              value={name}
              onChange={setName}
            />
            <Field
              id={`${uid}-role`}
              label="Designation / role"
              value={role}
              onChange={setRole}
            />
          </div>

          <Field
            id={`${uid}-org`}
            label="College / company / incubator"
            value={org}
            onChange={setOrg}
          />

          <label className="tp-label">Expertise tags (max {MAX_TAGS})</label>
          <div className="tp-tags">
            {tags.map((t) => (
              <span key={t} className="tp-tag">
                #{t}
                <button
                  type="button"
                  aria-label={`Remove ${t}`}
                  onClick={() => setTags(tags.filter((x) => x !== t))}
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>

          <div className="tp-quick">
            <span>Quick add:</span>
            {QUICK_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => addTag(t)}
                disabled={tags.length >= MAX_TAGS}
              >
                +{t}
              </button>
            ))}
          </div>

          <form
            className="tp-add"
            onSubmit={(e) => {
              e.preventDefault();
              addTag(draft);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add custom tag (e.g., Solidity, Next.js)"
              aria-label="Add custom tag"
            />
            <button type="submit" disabled={tags.length >= MAX_TAGS}>
              <Plus size={13} /> Add
            </button>
          </form>

          <div className="tp-grid2">
            <Field
              id={`${uid}-ig`}
              label="Instagram URL"
              value={instagram}
              onChange={setInstagram}
            />
            <Field
              id={`${uid}-li`}
              label="LinkedIn URL"
              value={linkedin}
              onChange={setLinkedin}
            />
            <Field
              id={`${uid}-gh`}
              label="GitHub URL"
              value={github}
              onChange={setGithub}
            />
            <Field
              id={`${uid}-wa`}
              label="WhatsApp number"
              value={whatsapp}
              onChange={setWhatsapp}
            />
          </div>

          <Field
            id={`${uid}-email`}
            label="Email address"
            value={email}
            onChange={setEmail}
            type="email"
          />

          <label className="tp-label">Select card accent style</label>
          <div className="tp-styles">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                data-active={style === s.id}
                onClick={() => setStyle(s.id)}
              >
                <span data-dot={s.id} /> {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* preview */}
        <div className="tp-preview">
          <span className="tp-preview-label">● Live card preview</span>

          <article className="tp-card spotlight-card" data-style={style} ref={cardRef} onMouseMove={handleSpotlight}>
            <div className="tp-card-top">
              <span className="tp-brand">
                <Shield size={13} /> TECHIES
              </span>
              <span className="tp-verified">Verified builder</span>
            </div>

            <div className="tp-identity">
              <span className="tp-photo">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt="" />
                ) : (
                  "NO PHOTO"
                )}
              </span>
              <div>
                <span className="tp-id">ID: {passId}</span>
                <strong>{name || "Your name"}</strong>
                <span className="tp-role">{role}</span>
                <span className="tp-org">@ {org}</span>
              </div>
            </div>

            <span className="tp-section">Expertise matrix</span>
            <div className="tp-card-tags">
              {tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </div>

            <span className="tp-section">Network link</span>
            <div className="tp-network">
              <div className="tp-socials">
                {github && (
                  <a href={github} aria-label="GitHub">
                    <Code2 size={13} />
                  </a>
                )}
                {linkedin && (
                  <a href={linkedin} aria-label="LinkedIn">
                    <Briefcase size={13} />
                  </a>
                )}
                {instagram && (
                  <a href={instagram} aria-label="Instagram">
                    <Camera size={13} />
                  </a>
                )}
                <span className="tp-issued">Issued: {issued}</span>
              </div>

              <div className="tp-qr" style={{ padding: '4px', background: 'white', borderRadius: '6px', flexShrink: 0 }}>
                {passId !== "TECH-..." && isFormValid ? (
                  <QRCodeSVG 
                    value={JSON.stringify(techPassData)} 
                    size={72} 
                    bgColor="#ffffff" 
                    fgColor="#000000" 
                    level="L" 
                  />
                ) : (
                  <div style={{ width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: '10px', textAlign: 'center' }}>
                    Required<br/>Fields
                  </div>
                )}
              </div>
            </div>

            <div className="tp-footer">
              <span>Techies network passport</span>
              <span>[secure id]</span>
            </div>
          </article>

          <div className="tp-actions">
            <button type="button" onClick={downloadPng}>
              <ImageIcon size={15} />
              Save PNG
            </button>
            <button type="button" onClick={downloadPdf}>
              <Download size={15} />
              Save PDF
            </button>
            <button type="button" onClick={share}>
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              {copied ? "Copied" : "Share"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="tp-field">
      <label className="tp-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
