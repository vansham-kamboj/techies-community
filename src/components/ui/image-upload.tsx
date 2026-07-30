"use client";

import { useState, useRef } from "react";
import { UploadCloud, X, Loader2, Image as ImageIcon } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className = "" }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (e.g. max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Create FormData
      const formData = new FormData();
      formData.append("file", file);

      // Upload via our secure backend to avoid CORS and Adblocker issues
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        throw new Error(uploadData.error || "Failed to upload image");
      }

      onChange(uploadData.secure_url);
    } catch (err: any) {
      setError(err.message || "An error occurred during upload");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    onChange("");
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
      />

      {value ? (
        <div className="relative w-full h-48 rounded-[12.8px] overflow-hidden border border-border group bg-foreground/5">
          <img src={value} alt="Upload preview" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
          
          <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="press px-4 py-2 bg-foreground/10 hover:bg-foreground/20 text-foreground text-sm font-medium rounded-[10px] transition-colors"
            >
              Change
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="press p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-[10px] transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={`w-full h-48 border-2 border-dashed rounded-[12.8px] flex flex-col items-center justify-center transition-colors ${
            isUploading 
              ? "border-primary/50 bg-primary/5 cursor-wait" 
              : "border-border hover:border-primary/50 bg-foreground/5 hover:bg-foreground/10 press"
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center text-primary">
              <Loader2 size={32} className="animate-spin mb-3" />
              <span className="text-sm font-medium">Uploading securely...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-foreground/50">
              <div className="w-12 h-12 rounded-full bg-foreground/5 flex items-center justify-center mb-3 text-primary group-hover:scale-110 transition-transform">
                <UploadCloud size={24} />
              </div>
              <span className="text-sm font-medium text-foreground mb-1">Click to upload image</span>
              <span className="text-xs">PNG, JPG, WEBP up to 5MB</span>
            </div>
          )}
        </button>
      )}

      {error && (
        <div className="mt-2 text-sm text-red-400 flex items-center gap-1.5">
          <X size={14} /> {error}
        </div>
      )}
    </div>
  );
}
