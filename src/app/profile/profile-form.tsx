"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    <div className="space-y-0">
      {/* Profile Header */}
      <div className="flex items-center justify-between py-6 rise" style={{ "--rise-delay": "100ms" } as any}>
        <div className="flex items-center gap-5">
          {sessionUser?.image && (
            <img src={sessionUser.image} alt="Avatar" className="w-16 h-16 rounded-full border border-white/10" />
          )}
          <div>
            <h2 className="text-3xl font-heading text-white tracking-normal">{name}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-1">
              <p className="text-white/50 font-display uppercase tracking-widest text-[10px]">ID: {initialData.techpassId}</p>
              <div className="w-1 h-1 rounded-full bg-white/20" />
              <p className="text-[#5ed29c] font-display uppercase tracking-widest text-[10px] font-bold">{initialData.communityPoints} Points</p>
              <div className="w-1 h-1 rounded-full bg-white/20" />
              <p className="text-white/50 font-display uppercase tracking-widest text-[10px]">Since {new Date(initialData.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
          <DialogTrigger asChild>
            <button className="press hidden md:flex px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] text-white font-medium rounded-[12px] border border-white/10 items-center gap-2 transition-all">
              <QrCode size={16} className="text-[#5ed29c]" />
              <span>Show QR</span>
            </button>
          </DialogTrigger>
          <DialogContent className="glass-panel text-white sm:max-w-md p-6">
            <DialogTitle className="text-center text-[#5ed29c] font-semibold text-xl">Your TechPass QR</DialogTitle>
            <DialogDescription className="text-center text-white/50 font-display uppercase tracking-widest text-[11px] mt-2">Ready to be scanned</DialogDescription>
            <div className="flex justify-center p-6 bg-white rounded-xl mx-auto my-6">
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
      <form onSubmit={handleSave} className="py-8 space-y-8 rise border-t border-white/5" style={{ "--rise-delay": "200ms" } as any}>
        <div>
          <h3 className="text-2xl font-heading text-white mb-1">Edit Details</h3>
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
      <div className="py-8 space-y-6 rise border-t border-white/5" style={{ "--rise-delay": "300ms" } as any}>
        <div>
          <h3 className="text-2xl font-heading text-red-400 mb-1">Danger Zone</h3>
          <p className="text-white/40 text-[13px]">Irreversible actions regarding your account data.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="press w-full sm:w-auto px-6 py-3 border border-white/10 text-white hover:bg-white/5 rounded-[12px] flex items-center justify-center gap-2 transition-colors">
            <LogOut size={16} /> Sign Out
          </button>
          
          <Dialog open={showDeleteModal} onOpenChange={(open) => {
            setShowDeleteModal(open);
            if (!open) setDeleteConfirmText("");
          }}>
            <DialogTrigger asChild>
              <button type="button" className="press w-full sm:w-auto px-6 py-3 bg-red-500/10 text-red-400 hover:text-red-300 border border-red-500/20 hover:bg-red-500/20 rounded-[12px] flex items-center justify-center gap-2 transition-colors">
                <Trash2 size={16} />
                Delete my data
              </button>
            </DialogTrigger>
            <DialogContent className="glass-panel text-white sm:max-w-md p-6">
              <DialogTitle className="text-red-400 font-semibold text-xl">Confirm Deletion</DialogTitle>
              <DialogDescription className="text-white/70 mt-2 text-sm">
                This action cannot be undone. This will permanently delete your TechPass data.
              </DialogDescription>
              <div className="my-4">
                <p className="text-white/90 text-sm mb-2">
                  Please type <strong className="text-white">delete my data</strong> to confirm.
                </p>
                <input 
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="glass-input w-full"
                  placeholder="delete my data"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-[10px] text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  disabled={deleteConfirmText !== "delete my data" || isDeleting}
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed rounded-[10px] text-sm font-medium transition-colors flex items-center gap-2"
                >
                  {isDeleting ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  Delete
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Mobile QR Floating Action Button */}
      {mounted && createPortal(
        <button 
          type="button"
          onClick={() => setShowQrModal(true)}
          className="press fixed bottom-6 right-6 z-50 md:hidden w-14 h-14 rounded-full bg-[#5ed29c] shadow-[0_4px_24px_rgba(94,210,156,0.3)] flex items-center justify-center"
          aria-label="Show QR Code"
        >
          <QrCode size={24} className="text-[#0a0d0c]" />
        </button>,
        document.body
      )}
    </div>
  );
}
