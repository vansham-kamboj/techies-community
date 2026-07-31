export type EventStatus = "draft" | "published" | "registration_open" | "registration_closed" | "completed" | "archived";
export type EventType = "online" | "offline" | "hybrid";
export type EventVisibility = "public" | "private";

export type EventRoleType = "organizer" | "admin";
export type RegistrationStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface Event {
  id: string;
  title: string;
  description: string | null;
  date: string; // ISO string from DB
  time: string;
  venue: string | null;
  googleMapsUrl: string | null;
  meetingLink: string | null;
  capacity: number | null;
  registrationDeadline: string | null;
  eventType: EventType | string;
  visibility: EventVisibility | string;
  status: EventStatus | string;
  bannerUrl: string | null;
  seriesId?: string | null;
  theme?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventRole {
  id: string;
  eventId: string;
  userId: string;
  role: EventRoleType | string;
  createdAt: string;
}

export interface EventSpeaker {
  id: string;
  eventId: string;
  name: string;
  role: string | null;
  bio: string | null;
  imageUrl: string | null;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  userId: string;
  techpassId: string;
  status: RegistrationStatus | string;
  registeredAt: string;
}

export interface EventAttendance {
  id: string;
  registrationId: string;
  checkedInAt: string;
  checkedInBy: string | null;
}

export interface EventSeries {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  bannerUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  status: "draft" | "published" | "completed" | string;
  organizerId: string;
  createdAt: string;
  updatedAt: string;
}
