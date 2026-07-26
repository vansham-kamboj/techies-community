"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { RefreshCw, Trash2, LogOut, QrCode } from "lucide-react";
import { TechPassData } from "@/lib/utils";

function ProfileField({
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
    <div className="flex flex-col gap-2">
      <label className="text-white/50 font-display uppercase tracking-widest text-[11px]" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass-input w-full placeholder:text-white/20"
      />
    </div>
  );
}

export function ProfileForm({ initialData, sessionUser }: { initialData: any, sessionUser: any }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [name, setName] = useState(initialData.name);
  const [designation, setDesignation] = useState(initialData.designation);
  const [org, setOrg] = useState(initialData.organization);
  const [expertiseStr, setExpertiseStr] = useState(initialData.expertise.join(", "));
  const [instagram, setInstagram] = useState(initialData.instagram || "");
  const [linkedin, setLinkedin] = useState(initialData.linkedin || "");
  const [github, setGithub] = useState(initialData.github || "");
  const [whatsapp, setWhatsapp] = useState(initialData.whatsapp || "");
  const [email, setEmail] = useState(initialData.email || "");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const expertise = expertiseStr.split(",").map((s: string) => s.trim()).filter(Boolean);
    const payload: TechPassData = {
      techpassId: initialData.techpassId,
      name,
      designation,
      organization: org,
      expertise,
      instagram,
      linkedin,
      github,
      whatsapp,
      email,
      createdAt: initialData.createdAt
    };

    try {
      const res = await fetch("/api/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error();
      alert("Profile updated successfully!");
      router.refresh();
    } catch {
      alert("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete your TechPass data? This cannot be undone.")) return;
    setIsDeleting(true);
    try {
      const res = await fetch("/api/students", { method: "DELETE" });
      if (!res.ok) throw new Error();
      router.push("/");
    } catch {
      alert("Failed to delete data.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Construct current pass data for QR
  const currentTechPassData = {
    techpassId: initialData.techpassId,
    name,
    designation,
    organization: org,
    expertise: expertiseStr.split(",").map((s: string) => s.trim()).filter(Boolean),
    instagram,
    linkedin,
    github,
    whatsapp,
    email,
    createdAt: initialData.createdAt
  };

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="flex items-center justify-between p-8 glass-panel rise" style={{ "--rise-delay": "100ms" } as any}>
        <div className="flex items-center gap-5">
          {sessionUser?.image && (
            <img src={sessionUser.image} alt="Avatar" className="w-16 h-16 rounded-full shadow-[0_0_20px_rgba(94,210,156,0.2)] border border-white/10" />
          )}
          <div>
            <h2 className="text-2xl font-semibold text-white tracking-tight">{name}</h2>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-white/50 font-display uppercase tracking-widest text-[10px]">ID: {initialData.techpassId}</p>
              <div className="w-1 h-1 rounded-full bg-white/20" />
              <p className="text-white/50 font-display uppercase tracking-widest text-[10px]">Since {new Date(initialData.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <button className="press px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 flex items-center gap-2 transition-all">
              <QrCode size={16} className="text-[#5ed29c]" />
              Show QR
            </button>
          </DialogTrigger>
          <DialogContent className="glass-panel text-white sm:max-w-md p-6">
            <DialogTitle className="text-center text-[#5ed29c] font-semibold text-xl">Your TechPass QR</DialogTitle>
            <DialogDescription className="text-center text-white/50 font-display uppercase tracking-widest text-[11px] mt-2">Ready to be scanned</DialogDescription>
            <div className="flex justify-center p-6 bg-white rounded-xl mx-auto my-6 shadow-[0_0_40px_rgba(255,255,255,0.1)]">
              <QRCodeSVG 
                value={JSON.stringify(currentTechPassData)} 
                size={250} 
                bgColor="#ffffff" 
                fgColor="#000000" 
                level="L" 
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="p-8 glass-panel space-y-8 rise" style={{ "--rise-delay": "200ms" } as any}>
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">Edit Details</h3>
          <p className="text-white/40 text-[13px]">Update your TechPass info. Changes apply immediately.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <ProfileField id="prof-name" label="Full Name" value={name} onChange={setName} />
          <ProfileField id="prof-desig" label="Designation" value={designation} onChange={setDesignation} />
          <ProfileField id="prof-org" label="Organization" value={org} onChange={setOrg} />
          <ProfileField id="prof-exp" label="Expertise (comma separated)" value={expertiseStr} onChange={setExpertiseStr} />
          
          <ProfileField id="prof-email" label="Email" value={email} onChange={setEmail} type="email" />
          <ProfileField id="prof-wa" label="WhatsApp" value={whatsapp} onChange={setWhatsapp} />
          <ProfileField id="prof-ig" label="Instagram URL" value={instagram} onChange={setInstagram} />
          <ProfileField id="prof-li" label="LinkedIn URL" value={linkedin} onChange={setLinkedin} />
          <div className="md:col-span-2">
            <ProfileField id="prof-gh" label="GitHub URL" value={github} onChange={setGithub} />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" disabled={isSaving} className="press btn-primary">
            {isSaving && <RefreshCw size={16} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </form>

      {/* Settings */}
      <div className="p-8 glass-danger space-y-6 rise" style={{ "--rise-delay": "300ms" } as any}>
        <div>
          <h3 className="text-lg font-semibold text-red-400 mb-1">Danger Zone</h3>
          <p className="text-white/40 text-[13px]">Irreversible actions regarding your account data.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="press w-full sm:w-auto px-6 py-3 border border-white/10 text-white hover:bg-white/5 rounded-[12px] flex items-center justify-center gap-2 transition-colors">
            <LogOut size={16} /> Sign Out
          </button>
          <button type="button" onClick={handleDelete} disabled={isDeleting} className="press w-full sm:w-auto px-6 py-3 bg-red-500/10 text-red-400 hover:text-red-300 border border-red-500/20 hover:bg-red-500/20 rounded-[12px] flex items-center justify-center gap-2 transition-colors">
            {isDeleting ? <RefreshCw size={16} className="animate-spin" /> : <Trash2 size={16} />}
            Delete my data
          </button>
        </div>
      </div>
    </div>
  );
}
