"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlignLeft, Users, Type, Save, Trash2, Link, Eye } from "lucide-react";
import { Event } from "@/lib/types/events";
import { ThemeSelector } from "@/components/ui/theme-selector";
import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { useEffect } from "react";
import dynamic from "next/dynamic";
const LocationPicker = dynamic(
  () => import("@/components/ui/location-picker"),
  { ssr: false, loading: () => <div className="h-64 w-full bg-foreground/5 animate-pulse rounded-[12.8px]" /> }
);
import { ImageUpload } from "@/components/ui/image-upload";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

interface EventFormProps {
  initialData?: Event;
  isEdit?: boolean;
}

export function EventForm({ initialData, isEdit = false }: EventFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : "",
    time: initialData?.time || "",
    venue: initialData?.venue || "",
    googleMapsUrl: initialData?.googleMapsUrl || "",
    meetingLink: initialData?.meetingLink || "",
    capacity: initialData?.capacity || "",
    eventType: initialData?.eventType || "offline",
    visibility: initialData?.visibility || "public",
    status: initialData?.status || "draft",
    theme: initialData?.theme || "default",
    bannerUrl: initialData?.bannerUrl || "",
    seriesId: initialData?.seriesId || "",
    registrationDeadline: initialData?.registrationDeadline ? new Date(initialData.registrationDeadline).toISOString().split('T')[0] : "",
  });

  const [seriesList, setSeriesList] = useState<{ id: string, title: string }[]>([]);
  const [speakers, setSpeakers] = useState<{ name: string, role: string, bio: string, imageUrl: string, id?: string }[]>([]);

  useEffect(() => {
    fetch("/api/series").then(res => res.json()).then(data => {
       if (Array.isArray(data)) setSeriesList(data);
    }).catch(() => {});
    
    if (isEdit && initialData?.id) {
       fetch(`/api/events/${initialData.id}/speakers`).then(res => res.json()).then(data => {
          if (Array.isArray(data)) setSpeakers(data);
       }).catch(() => {});
    }
  }, [isEdit, initialData?.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = isEdit ? `/api/events/${initialData?.id}` : "/api/events";
      const method = isEdit ? "PATCH" : "POST";

      const payload = {
        ...formData,
        seriesId: formData.seriesId || null,
        registrationDeadline: formData.registrationDeadline || null,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save event");
      }

      const resData = await res.json();
      const eventId = isEdit ? initialData?.id : resData.event?.id;

      if (eventId) {
        await fetch(`/api/events/${eventId}/speakers`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ speakers }),
        });
      }

      router.push("/events");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isEdit || !initialData) return;
    if (!confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;

    try {
      const res = await fetch(`/api/events/${initialData.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete event");
      
      router.push("/events");
      router.refresh();
    } catch (err) {
      alert("Error deleting event");
    }
  };

  const inputClasses = "w-full pl-11 pr-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-[#5ed29c]/50 transition-colors";
  const selectClasses = "w-full px-4 py-3 rounded-[12.8px] bg-white/[0.04] border border-white/10 text-white focus:outline-none focus:border-[#5ed29c]/50 appearance-none transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-0">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-[12.8px] text-sm mb-8">
          {error}
        </div>
      )}

      {/* Core Details */}
      <div className="py-8 space-y-5">
        <h3 className="text-2xl font-medium text-white mb-1">Core Details</h3>
        <p className="text-white/40 text-[13px] mb-6">The essential information about your event.</p>
        
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Event Title *</label>
          <div className="relative">
            <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input required type="text" name="title" value={formData.title} onChange={handleChange} className={inputClasses} placeholder="Awesome Tech Meetup" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Description</label>
          <RichTextEditor
            value={formData.description}
            onChange={(val) => setFormData({ ...formData, description: val })}
          />
        </div>
        
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Banner Image</label>
          <ImageUpload
            value={formData.bannerUrl}
            onChange={(url) => setFormData({ ...formData, bannerUrl: url })}
          />
        </div>
        
        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Event Series</label>
          <select name="seriesId" value={formData.seriesId} onChange={handleChange} className={selectClasses}>
            <option value="" className="bg-black">None (Standalone Event)</option>
            {seriesList.map(s => (
              <option key={s.id} value={s.id} className="bg-black">{s.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Date & Location */}
      <div className="py-8 border-t border-white/10 space-y-5">
        <div className="mb-2">
          <h3 className="text-2xl font-medium text-white mb-1">Date & Location</h3>
          <p className="text-white/40 text-[13px]">When and where the event takes place.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          <div>
            <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Date *</label>
            <DatePicker
              value={formData.date}
              onChange={(v) => setFormData({ ...formData, date: v })}
              required
            />
          </div>

          <div>
            <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Time *</label>
            <TimePicker
              value={formData.time}
              onChange={(v) => setFormData({ ...formData, time: v })}
              required
            />
          </div>
        </div>

        {/* Location or Meeting Link */}
        {formData.eventType === "online" ? (
          <div className="mt-5">
            <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Meeting Link *</label>
            <div className="relative">
              <Link className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
              <input 
                type="url" 
                name="meetingLink" 
                value={formData.meetingLink} 
                onChange={handleChange} 
                required
                className={inputClasses} 
                placeholder="https://zoom.us/j/..." 
              />
            </div>
            <p className="text-white/40 text-[12px] mt-2">This link will only be visible to attendees 10 minutes before the event starts.</p>
          </div>
        ) : (
          <LocationPicker
            venue={formData.venue}
            googleMapsUrl={formData.googleMapsUrl}
            onVenueChange={(v) => setFormData({ ...formData, venue: v })}
            onGoogleMapsUrlChange={(v) => setFormData({ ...formData, googleMapsUrl: v })}
          />
        )}
        
        <div className="mt-5">
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Registration Deadline (Optional)</label>
          <DatePicker
            value={formData.registrationDeadline}
            onChange={(v) => setFormData({ ...formData, registrationDeadline: v })}
          />
        </div>
      </div>

      {/* Settings */}
      <div className="py-8 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
        <div className="md:col-span-2 mb-2">
          <h3 className="text-2xl font-medium text-white mb-1">Settings</h3>
          <p className="text-white/40 text-[13px]">Configure capacity, type, and visibility.</p>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Capacity</label>
          <div className="relative">
            <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} className={inputClasses} placeholder="e.g. 100 (leave blank for unlimited)" />
          </div>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Event Type</label>
          <select name="eventType" value={formData.eventType} onChange={handleChange} className={selectClasses}>
            <option value="offline" className="bg-black">Offline</option>
            <option value="online" className="bg-black">Online</option>
            <option value="hybrid" className="bg-black">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Visibility</label>
          <select name="visibility" value={formData.visibility} onChange={handleChange} className={selectClasses}>
            <option value="public" className="bg-black">Public</option>
            <option value="private" className="bg-black">Private</option>
          </select>
        </div>

        <div>
          <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className={selectClasses}>
            <option value="draft" className="bg-black">Draft</option>
            <option value="published" className="bg-black">Published</option>
            <option value="registration_open" className="bg-black">Registration Open</option>
            <option value="registration_closed" className="bg-black">Registration Closed</option>
            <option value="completed" className="bg-black">Completed</option>
            <option value="archived" className="bg-black">Archived</option>
          </select>
        </div>

        <div className="md:col-span-2 mt-4">
          <ThemeSelector 
            value={formData.theme} 
            onChange={(v) => setFormData({ ...formData, theme: v })} 
          />
        </div>
      </div>

      {/* Speakers */}
      <div className="py-8 border-t border-white/10 space-y-5">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-medium text-white mb-1">Speakers</h3>
            <p className="text-white/40 text-[13px]">Add speakers, panelists, or hosts.</p>
          </div>
          <button 
            type="button" 
            onClick={() => setSpeakers([...speakers, { name: "", role: "", bio: "", imageUrl: "" }])}
            className="press px-4 py-2 rounded-xl bg-white/5 text-white hover:bg-white/10 text-sm font-medium transition-colors"
          >
            Add Speaker
          </button>
        </div>
        
        <div className="space-y-6">
          {speakers.map((speaker, index) => (
            <div key={index} className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] relative">
              <button 
                type="button" 
                onClick={() => setSpeakers(speakers.filter((_, i) => i !== index))}
                className="absolute top-4 right-4 text-white/40 hover:text-red-400 transition-colors p-2"
                aria-label="Remove speaker"
              >
                <Trash2 size={16} />
              </button>
              
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-6">
                <div>
                  <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Photo</label>
                  <ImageUpload
                    value={speaker.imageUrl}
                    onChange={(url) => {
                      const newSpeakers = [...speakers];
                      newSpeakers[index].imageUrl = url;
                      setSpeakers(newSpeakers);
                    }}
                  />
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Name *</label>
                      <input 
                        required 
                        type="text" 
                        value={speaker.name} 
                        onChange={(e) => {
                          const newSpeakers = [...speakers];
                          newSpeakers[index].name = e.target.value;
                          setSpeakers(newSpeakers);
                        }} 
                        className={inputClasses} 
                        placeholder="Jane Doe" 
                      />
                    </div>
                    <div>
                      <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Role/Company</label>
                      <input 
                        type="text" 
                        value={speaker.role} 
                        onChange={(e) => {
                          const newSpeakers = [...speakers];
                          newSpeakers[index].role = e.target.value;
                          setSpeakers(newSpeakers);
                        }} 
                        className={inputClasses} 
                        placeholder="CTO @ TechCorp" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-display text-[11px] uppercase tracking-[0.2em] opacity-50 mb-2">Bio</label>
                    <textarea 
                      value={speaker.bio} 
                      onChange={(e) => {
                        const newSpeakers = [...speakers];
                        newSpeakers[index].bio = e.target.value;
                        setSpeakers(newSpeakers);
                      }} 
                      className={`${inputClasses} min-h-[80px] resize-y`} 
                      placeholder="A brief introduction..." 
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {speakers.length === 0 && (
            <div className="text-center py-8 text-white/30 border border-dashed border-white/10 rounded-2xl text-sm">
              No speakers added yet
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-8 border-t border-white/10">
        {isEdit ? (
          <button type="button" onClick={handleDelete} className="press flex items-center gap-2 px-5 py-3 rounded-[12px] bg-red-500/10 text-red-400 font-medium hover:bg-red-500/20 transition-colors text-sm border border-red-500/20">
            <Trash2 size={16} /> Delete Event
          </button>
        ) : (
          <div />
        )}
        
        <button disabled={loading} type="submit" className="press btn-primary">
          <Save size={18} /> {loading ? "Saving..." : isEdit ? "Update Event" : "Create Event"}
        </button>
      </div>
    </form>
  );
}
