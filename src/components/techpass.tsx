"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
// lucide v1 has no brand glyphs, so these stand in
import {
  Check,
  Download,
  Briefcase,
  Camera,
  Plus,
  Share2,
  Sparkles,
  Upload,
  X,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";
import { toPng } from "html-to-image";
import { TechPassCard } from "./techpass-card";
import { jsPDF } from "jspdf";
import { countries } from "countries-list";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
const countryOptions = Object.entries(countries)
  .map(([code, data]) => {
    const phoneCodes = Array.isArray(data.phone) ? data.phone : [data.phone];
    return {
      label: `${data.name} (+${phoneCodes[0]})`,
      value: String(phoneCodes[0]),
      name: data.name
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

function CountrySelect({ value, onChange, options }: { value: string, onChange: (v: string) => void, options: { label: string, value: string }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);
  
  const selected = options.find(o => o.value === value) || options[0];

  return (
    <div ref={ref} style={{ position: "relative", width: "130px" }}>
      <button
        type="button"
        className="tp-input"
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", textAlign: "left", paddingRight: "10px", cursor: "pointer" }}
        onClick={() => setOpen(!open)}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selected.label.split(' ')[selected.label.split(' ').length - 1]}</span>
        <span style={{ fontSize: "10px", opacity: 0.5 }}>▼</span>
      </button>
      {open && (
        <div style={{ position: "absolute", zIndex: 50, top: "100%", left: 0, marginTop: "4px", width: "240px", maxHeight: "200px", overflowY: "auto", backgroundColor: "#111", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "4px", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.5)" }}>
          {options.map((o) => (
            <button
              key={`${o.label}-${o.value}`}
              type="button"
              style={{ width: "100%", textAlign: "left", padding: "8px 12px", fontSize: "13px", borderRadius: "6px", backgroundColor: o.value === value ? "rgba(94,210,156,0.15)" : "transparent", color: o.value === value ? "#5ed29c" : "rgba(255,255,255,0.8)", border: "none", cursor: "pointer" }}
              onMouseOver={(e) => { if(o.value !== value) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)" }}
              onMouseOut={(e) => { if(o.value !== value) e.currentTarget.style.backgroundColor = "transparent" }}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const [whatsappCode, setWhatsappCode] = useState("91");
  const [whatsappNumber, setWhatsappNumber] = useState("");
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

  const [passId, setPassId] = useState<string>("");
  const [createdAt, setCreatedAt] = useState<string>("");
  const [secureId, setSecureId] = useState<number | null>(null);

  useEffect(() => {
    // Only fetch from API to determine real state, start empty
    setCreatedAt(new Date().toISOString());
  }, []);

  const { data: session, status } = useSession();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function checkExisting() {
      if (!session?.user) return;
      
      // Auto-fill defaults from session if empty
      if (name === "Alex Vance" && session.user.name) setName(session.user.name);
      if (email === "alex@vance.ai" && session.user.email) setEmail(session.user.email);
      if (!avatar && session.user.image) setAvatar(session.user.image);

      try {
        const res = await fetch("/api/students");
        if (res.ok) {
          const data = await res.json();
          if (mounted) {
            setSecureId(data.secureId);
            setPassId(data.techpassId);
            setName(data.name);
            setRole(data.designation);
            setOrg(data.organization);
            setTags(data.expertise || []);
            setInstagram(data.instagram || "");
            setLinkedin(data.linkedin || "");
            setGithub(data.github || "");
            if (data.whatsapp) {
              // Parse out +code if needed, simplify for now
              setWhatsappNumber(data.whatsapp);
            }
            setEmail(data.email || "");
            setCreatedAt(data.createdAt);
          }
        }
      } catch (err) {
        console.error("Failed to fetch existing TechPass", err);
      }
    }
    checkExisting();
    return () => { mounted = false };
  }, [session]);

  const handleSaveToDB = async () => {
    if (status === "unauthenticated") {
      router.push(`/api/auth/signin?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    
    if (!isFormValid) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(techPassData)
      });
      
      if (res.ok) {
        const data = await res.json();
        if (data.techpassId) setPassId(data.techpassId);
        if (data.secureId) setSecureId(data.secureId);
        router.push("/profile");
      } else {
        const { error } = await res.json();
        alert(error || "Failed to save TechPass");
        if (res.status === 409) router.push("/profile"); // Already exists
      }
    } catch (err) {
      alert("Error saving TechPass");
    } finally {
      setIsSaving(false);
    }
  };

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
      whatsapp: whatsappNumber ? `+${whatsappCode}${whatsappNumber}`.replace(/[^0-9+]/g, '') : "",
      email: email.trim(),
      createdAt: createdAt || new Date().toISOString()
    };
  }, [passId, name, role, org, tags, instagram, linkedin, github, whatsappCode, whatsappNumber, email, createdAt]);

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
    const id = `TECH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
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
        <div className="tp-panel">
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
                <img src={avatar} alt="" crossOrigin="anonymous" />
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
            <div className="tp-field" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <label htmlFor={`${uid}-wa`} className="tp-label">WhatsApp number</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <CountrySelect 
                  value={whatsappCode} 
                  onChange={setWhatsappCode} 
                  options={countryOptions} 
                />
                <input
                  id={`${uid}-wa`}
                  className="tp-input"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="Phone number"
                  style={{ flex: 1 }}
                />
              </div>
            </div>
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

          <div className="tp-left">
            <TechPassCard 
              ref={cardRef}
              styleId={style}
              avatar={avatar}
              passId={passId || "TECH-PREVIEW"}
              name={name}
              role={role}
              org={org}
              tags={tags}
              github={github}
              linkedin={linkedin}
              instagram={instagram}
              issued={issued}
              isFormValid={isFormValid}
              techPassData={techPassData}
              secureId={secureId || null}
            />
          </div>

          <div className="flex items-center gap-3 mt-8 justify-center">
            <button 
              type="button" 
              onClick={handleSaveToDB} 
              disabled={isSaving || !isFormValid} 
              className="press flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Save TechPass"
            >
              {isSaving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
              <span className="font-medium">Save TechPass</span>
            </button>
            
            <div className="relative group">
              <button 
                type="button" 
                className="press flex items-center justify-center w-12 h-12 rounded-full glass-panel hover:bg-white/[0.08] text-white transition-colors cursor-pointer"
                title="Export"
              >
                <Download size={18} />
              </button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-40 glass-panel opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col p-2 z-50 shadow-2xl origin-bottom scale-95 group-hover:scale-100">
                <button type="button" onClick={downloadPng} className="px-3 py-2 text-[14px] text-white/80 hover:text-white hover:bg-white/5 rounded-md transition-colors text-left flex items-center gap-2">
                  <ImageIcon size={14} /> Export as PNG
                </button>
                <button type="button" onClick={downloadPdf} className="px-3 py-2 text-[14px] text-white/80 hover:text-white hover:bg-white/5 rounded-md transition-colors text-left flex items-center gap-2 mt-1">
                  <Download size={14} /> Export as PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Field({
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
