import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TechPassData {
  techpassId: string;
  name: string;
  designation: string;
  organization: string;
  expertise: string[];
  instagram: string;
  linkedin: string;
  github: string;
  whatsapp: string;
  email: string;
  createdAt: string;
  scannedAt?: string;
}

export function sanitizeTechPassData(data: unknown): TechPassData | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  
  if (typeof d.techpassId !== 'string' || !d.techpassId) return null;
  if (typeof d.name !== 'string' || !d.name) return null;
  if (typeof d.designation !== 'string' || !d.designation) return null;
  if (typeof d.organization !== 'string' || !d.organization) return null;

  const truncate = (s: string, max: number) => s.slice(0, max);
  const validateUrl = (url: unknown): string => {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (trimmed && (trimmed.startsWith('https://') || trimmed.startsWith('http://'))) {
      return truncate(trimmed, 200);
    }
    return '';
  };

  let expertise: string[] = [];
  if (Array.isArray(d.expertise)) {
    expertise = d.expertise
      .filter((e: unknown) => typeof e === 'string')
      .map((e: string) => truncate(e.trim(), 20))
      .slice(0, 10);
  } else if (typeof d.expertise === 'string') {
    expertise = (d.expertise as string).split(',').map(s => truncate(s.trim(), 20)).slice(0, 10);
  }

  let whatsapp = '';
  if (typeof d.whatsapp === 'string') {
    whatsapp = d.whatsapp.replace(/[^\d+]/g, '');
    if (whatsapp.length > 20) whatsapp = whatsapp.slice(0, 20);
  }

  let email = '';
  if (typeof d.email === 'string') {
    const trimmed = d.email.trim();
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      email = truncate(trimmed, 100);
    }
  }

  return {
    techpassId: truncate(d.techpassId, 50),
    name: truncate(d.name, 100),
    designation: truncate(d.designation, 100),
    organization: truncate(d.organization, 100),
    expertise,
    instagram: validateUrl(d.instagram),
    linkedin: validateUrl(d.linkedin),
    github: validateUrl(d.github),
    whatsapp,
    email,
    createdAt: typeof d.createdAt === 'string' ? truncate(d.createdAt, 50) : new Date().toISOString(),
    scannedAt: typeof d.scannedAt === 'string' ? truncate(d.scannedAt, 50) : undefined
  };
}
