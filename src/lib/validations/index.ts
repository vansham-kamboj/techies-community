import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(2000).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM"),
  venue: z.string().max(200).nullable().optional(),
  googleMapsUrl: z.string().url().max(500).nullable().optional().or(z.literal("")),
  meetingLink: z.string().url().max(500).nullable().optional().or(z.literal("")),
  capacity: z.union([z.string(), z.number()]).transform((val) => {
    if (val === "" || val === null || val === undefined) return null;
    const parsed = typeof val === 'string' ? parseInt(val, 10) : val;
    return isNaN(parsed) ? null : parsed;
  }).nullable().optional(),
  registrationDeadline: z.string().nullable().optional(),
  eventType: z.enum(["offline", "online", "hybrid"]).default("offline"),
  visibility: z.enum(["public", "private"]).default("public"),
  status: z.enum(["draft", "published", "registration_open", "registration_closed", "completed", "archived"]).default("draft"),
  bannerUrl: z.string().url().max(500).nullable().optional().or(z.literal("")),
  seriesId: z.string().nullable().optional(),
  theme: z.string().default("default"),
});

export const updateEventSchema = eventSchema.partial();

export const studentSchema = z.object({
  name: z.string().min(2).max(100),
  designation: z.string().min(2).max(100),
  organization: z.string().min(2).max(100),
  expertise: z.array(z.string().min(1).max(50)).max(10),
  instagram: z.string().max(100).nullable().optional(),
  linkedin: z.string().max(100).nullable().optional(),
  github: z.string().max(100).nullable().optional(),
  whatsapp: z.string().max(20).nullable().optional(),
  email: z.string().email().max(150).nullable().optional(),
});

export const updateStudentSchema = studentSchema.partial();

export const connectionScanSchema = z.object({
  techpassId: z.string().min(1).max(50)
});

export const connectionSyncSchema = z.object({
  techpassIds: z.array(z.string().min(1).max(50)).max(1000)
});

export const seriesSchema = z.object({
  title: z.string().min(3).max(100),
  slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/, "Must be URL friendly lowercase slug"),
  description: z.string().max(2000).nullable().optional(),
  bannerUrl: z.string().url().max(500).nullable().optional().or(z.literal("")),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD").nullable().optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD").nullable().optional(),
  status: z.enum(["draft", "published", "completed"]).default("draft"),
  theme: z.string().default("default"),
  eventIds: z.array(z.string()).optional(),
});

export const updateSeriesSchema = seriesSchema.partial();
