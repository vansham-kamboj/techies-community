import {
  timestamp,
  pgTable,
  text,
  primaryKey,
  integer,
  pgSequence,
  unique,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";
import { sql } from "drizzle-orm";

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  passwordHash: text("passwordHash"),
  image: text("image"),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

export const secureIdSeq = pgSequence("students_secure_id_seq");

export const students = pgTable("student", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  secureId: integer("secure_id").notNull().default(sql`nextval('students_secure_id_seq')`),
  techpassId: text("techpassId").notNull().unique(),
  name: text("name").notNull(),
  designation: text("designation").notNull(),
  organization: text("organization").notNull(),
  expertise: text("expertise").array().notNull(),
  instagram: text("instagram"),
  linkedin: text("linkedin"),
  github: text("github"),
  whatsapp: text("whatsapp"),
  email: text("email"),
  communityPoints: integer("communityPoints").notNull().default(0),
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
});

export const events = pgTable("event", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  seriesId: text("seriesId").references(() => eventSeries.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description"),
  date: timestamp("date", { mode: "string" }).notNull(),
  time: text("time").notNull(),
  venue: text("venue"),
  googleMapsUrl: text("googleMapsUrl"),
  meetingLink: text("meetingLink"),
  capacity: integer("capacity"),
  registrationDeadline: timestamp("registrationDeadline", { mode: "string" }),
  eventType: text("eventType").notNull().default("offline"),
  visibility: text("visibility").notNull().default("public"),
  status: text("status").notNull().default("draft"),
  theme: text("theme").notNull().default("default"),
  bannerUrl: text("bannerUrl"),
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "string" }).notNull().defaultNow(),
});

export const eventRoles = pgTable("event_role", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("eventId").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("organizer"), // organizer, admin
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
});

export const eventSpeakers = pgTable("event_speaker", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("eventId").notNull().references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  role: text("role"),
  bio: text("bio"),
  imageUrl: text("imageUrl"),
});

export const eventRegistrations = pgTable("event_registration", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("eventId").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  techpassId: text("techpassId").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected, cancelled, waitlisted
  waitlistPosition: integer("waitlistPosition"),
  registeredAt: timestamp("registeredAt", { mode: "string" }).notNull().defaultNow(),
}, (t) => [
  unique("event_user_unique").on(t.eventId, t.userId)
]);

export const eventAttendance = pgTable("event_attendance", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  registrationId: text("registrationId").notNull().references(() => eventRegistrations.id, { onDelete: "cascade" }),
  checkedInAt: timestamp("checkedInAt", { mode: "string" }).notNull().defaultNow(),
  checkedInBy: text("checkedInBy").references(() => users.id, { onDelete: "set null" }), // Organizer ID
});

export const userConnections = pgTable("user_connection", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  connectedUserId: text("connectedUserId").references(() => users.id, { onDelete: "cascade" }), // if the scanned user is on platform
  connectedTechpassId: text("connectedTechpassId").notNull(), // always store techpass id just in case
  source: text("source").notNull().default("manual_scan"), // manual_scan, event_attendance
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
});

export const eventSeries = pgTable("event_series", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  bannerUrl: text("bannerUrl"),
  startDate: timestamp("startDate", { mode: "string" }),
  endDate: timestamp("endDate", { mode: "string" }),
  status: text("status").notNull().default("draft"), // draft, published, completed
  theme: text("theme").notNull().default("default"),
  organizerId: text("organizerId").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { mode: "string" }).notNull().defaultNow(),
});

export const seriesRegistrations = pgTable("series_registration", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  seriesId: text("seriesId").notNull().references(() => eventSeries.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  techpassId: text("techpassId").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  registeredAt: timestamp("registeredAt", { mode: "string" }).notNull().defaultNow(),
}, (t) => [
  unique("series_user_unique").on(t.seriesId, t.userId)
]);

export const seriesCertificates = pgTable("series_certificate", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  seriesId: text("seriesId").notNull().references(() => eventSeries.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionsAttended: integer("sessionsAttended").notNull().default(0),
  sessionsMissed: integer("sessionsMissed").notNull().default(0),
  completionPercentage: integer("completionPercentage").notNull().default(0),
  issuedAt: timestamp("issuedAt", { mode: "string" }),
});

export const eventFeedback = pgTable("event_feedback", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("eventId").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comments: text("comments"),
  submittedAt: timestamp("submittedAt", { mode: "string" }).notNull().defaultNow(),
});

export const announcements = pgTable("announcement", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  eventId: text("eventId").references(() => events.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  postedBy: text("postedBy").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "string" }).notNull().defaultNow(),
});

export const userBadges = pgTable("user_badge", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  badgeName: text("badgeName").notNull(),
  awardedAt: timestamp("awardedAt", { mode: "string" }).notNull().defaultNow(),
});
