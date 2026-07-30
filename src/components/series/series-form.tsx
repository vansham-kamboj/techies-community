"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, AlignLeft, Type, Link as LinkIcon, Save, Plus } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";
import { ThemeSelector } from "@/components/ui/theme-selector";

export function SeriesForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    bannerUrl: "",
    startDate: "",
    endDate: "",
    status: "draft",
    theme: "default",
    eventIds: [] as string[],
  });

  const [availableEvents, setAvailableEvents] = useState<any[]>([]);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = await res.json();
          // Filter to events that don't already belong to a series
          setAvailableEvents(data.filter((e: any) => !e.seriesId));
        }
      } catch (err) {
        console.error("Failed to load events", err);
      }
    }
    fetchEvents();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let value = e.target.value;
    // Auto-generate slug if title changes and slug hasn't been manually edited
    if (e.target.name === "title" && (!formData.slug || formData.slug === formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''))) {
      const autoSlug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      setFormData({ ...formData, title: value, slug: autoSlug });
      return;
    }
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/series", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          // Send dates as YYYY-MM-DD (schema expects this format) or omit if empty
          startDate: formData.startDate || undefined,
          endDate: formData.endDate || undefined,
          // Send empty strings as undefined so Zod doesn't choke
          description: formData.description || undefined,
          bannerUrl: formData.bannerUrl || undefined,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create series");
      }

      const { series } = await res.json();
      router.push(`/series/${series.slug}/dashboard`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-[12.8px] text-sm">
          {error}
        </div>
      )}

      {/* Main Info */}
      <div className="space-y-5">
        <h3 className="font-heading text-lg mb-4 text-[#5ed29c]">Core Details</h3>
        
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Series Title *</label>
          <div className="relative">
            <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c]" placeholder="AI Agent Workshop Series" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">URL Slug *</label>
          <div className="relative">
            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input required type="text" name="slug" value={formData.slug} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c]" placeholder="ai-agent-workshop" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Description</label>
          <div className="relative">
            <AlignLeft className="absolute left-4 top-4 text-white/40" size={16} />
            <textarea name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c]" placeholder="What is this series about?" />
          </div>
        </div>
        
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Banner Image</label>
          <ImageUpload
            value={formData.bannerUrl}
            onChange={(url) => setFormData({ ...formData, bannerUrl: url })}
          />
        </div>
      </div>

      {/* Date & Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Start Date</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] [color-scheme:dark]" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">End Date</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] [color-scheme:dark]" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-3 rounded-[12.8px] bg-white/[0.04] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] text-white focus:outline-none focus:shadow-[inset_0_0_0_1px_#5ed29c] appearance-none">
            <option value="draft" className="bg-black">Draft</option>
            <option value="published" className="bg-black">Published</option>
            <option value="completed" className="bg-black">Completed</option>
          </select>
        </div>

        <div className="md:col-span-2 mt-4">
          <ThemeSelector 
            value={(formData as any).theme || "default"} 
            onChange={(v) => setFormData({ ...formData, theme: v })} 
          />
        </div>
      </div>

      {/* Event Selection */}
      <div className="space-y-5 pt-4">
        <h3 className="font-heading text-lg mb-2 text-[#5ed29c]">Add Events</h3>
        <p className="text-white/50 text-[13px]">Select existing events to include in this series.</p>
        
        {availableEvents.length === 0 ? (
          <div className="text-white/40 text-sm border border-dashed border-white/10 rounded-[12px] p-6 text-center">
            No standalone events available. You can add them later.
          </div>
        ) : (
          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {availableEvents.map(event => (
              <label key={event.id} className="flex items-center gap-3 p-3 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] cursor-pointer transition-colors border border-white/5">
                <input 
                  type="checkbox" 
                  checked={formData.eventIds.includes(event.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({ ...formData, eventIds: [...formData.eventIds, event.id] });
                    } else {
                      setFormData({ ...formData, eventIds: formData.eventIds.filter(id => id !== event.id) });
                    }
                  }}
                  className="w-4 h-4 rounded border-white/20 text-[#5ed29c] focus:ring-[#5ed29c] bg-white/5"
                />
                <span className="text-white text-sm">{event.title}</span>
                <span className="text-white/40 text-xs ml-auto">
                  {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <button disabled={loading} type="submit" className="press flex items-center gap-2 px-6 py-3 rounded-[12.8px] bg-[#5ed29c] text-black font-semibold hover:bg-[#4fd6b0] transition-colors disabled:opacity-50">
          <Save size={16} /> {loading ? "Creating..." : "Create Series"}
        </button>
      </div>
    </form>
  );
}
