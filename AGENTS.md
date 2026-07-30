<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Web App Codebase Context

## Tech Stack
- **Framework**: Next.js (App Router), React 19
- **Styling**: Tailwind CSS v4, `shadcn/ui`, `framer-motion` (via `tw-animate-css` / `lucide-react`)
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Authentication**: NextAuth (v5 beta) with Drizzle adapter

## Database Schema (`src/lib/db/schema.ts`)
- **NextAuth Tables**: `users`, `accounts`, `sessions`, `verificationTokens`
- **`students` Table**: Contains user profiles/TechPass info. 
  - Fields: `userId` (FK to `users.id`), `secureId` (auto-incrementing integer), `techpassId` (unique string, e.g., TECH-ABCD1234), `name`, `designation`, `organization`, `expertise` (array), social links (`instagram`, `linkedin`, `github`, `whatsapp`, `email`), `createdAt`.
- **Event Management Tables (Phase 1 & 8)**:
  - `events`: Stores event details (`id`, `title`, `date`, `time`, `venue`, `capacity`, `status`, `theme`, etc.). `description` field stores HTML from rich text editor.
  - `eventRoles`: Maps users to roles in events (`eventId`, `userId`, `role` [organizer/admin]).
  - `eventSpeakers`: Stores event speakers (`eventId`, `name`, `role`, `bio`, `imageUrl`).
  - `eventRegistrations`: Links users/techpasses to events (`eventId`, `userId`, `techpassId`, `status`). Includes waitlist states.
  - `eventAttendance`: Records check-ins via TechPass QR (`registrationId`, `checkedInAt`, `checkedInBy`).
  - `announcements`: Global and event-specific announcements (`id`, `title`, `content`, `eventId`, `authorId`).
- **Connections Hub (Phase 7)**:
  - `userConnections`: Stores a user's scanned connections and automatically networks co-attendees of events.

- **Event Series Tables (Phase 9)**:
  - `event_series`: Groups multiple events (`id`, `title`, `slug`, `organizerId`).
  - `series_registration`: Tracks users who register for the whole series.
  - `series_certificate`: Data model for future series-level certificates.

## Backend Services
- **EventService (`src/lib/services/event.service.ts`)**: Handles CRUD for `events`, `eventRoles`, `eventSpeakers`. Now fetches parent `series` context.
- **SeriesService (`src/lib/services/series.service.ts`)**: Handles CRUD for `event_series`, auto-enrolls members into child events.
- **RegistrationService (`src/lib/services/registration.service.ts`)**: Handles user registrations, waitlist management, and auto-promotions (Phase 8).
- **AttendanceService (`src/lib/services/attendance.service.ts`)**: Validates TechPass scans, marks attendance, awards community points (Phase 8).
- **AnnouncementService (`src/lib/services/announcement.service.ts`)**: Handles global and event announcements (Phase 8).
- **ConnectionService (`src/lib/services/connection.service.ts`)**: Handles logic for the Connections Hub, retrieving connections, syncing legacy connections, and manual addition (Phase 7).

## Validations & Security
- **Zod Schemas (`src/lib/validations/index.ts`)**: Validates incoming requests. Now includes `seriesSchema` and `seriesId` in `eventSchema`.
- **IDOR Prevention**: Actions rely strictly on session `userId`.

## API Endpoints
- **Uploads API**:
  - `GET /api/upload-signature`: Generates a secure cryptographic signature for direct client-to-Cloudinary image uploads.
  - `POST /api/upload`: Direct file upload endpoint to Cloudinary using streams.
- **Auth**: 
  - `/api/auth/[...nextauth]` handles standard NextAuth authentication.
  - `/api/auth/mobile/login` & `/api/auth/mobile/register`: Handles custom credentials authentication for native mobile app integration.
- **Students API** (`/api/students/route.ts`):
  - `GET`: Fetches the authenticated user's `students` profile.
  - `POST`: Creates a new `students` profile. Generates a random `techpassId`.
  - `PATCH`: Updates the authenticated user's profile.
  - `DELETE`: Deletes the authenticated user's profile.
- **Events API** (`/api/events/route.ts`, `/api/events/[eventId]/route.ts`):
  - `GET /api/events`: Fetches all events.
  - `POST /api/events`: Creates a new event.
  - `GET /api/events/[eventId]`: Fetches a single event.
  - `PATCH /api/events/[eventId]`: Updates an event.
  - `DELETE /api/events/[eventId]`: Deletes an event.
- **Series API** (`/api/series/route.ts`, `/api/series/[slug]/route.ts`):
  - `GET /api/series`: Fetches all series.
  - `POST /api/series`: Creates a new series.
  - `GET /api/series/[slug]`: Fetches series details and child events.
  - `POST /api/series/[slug]/registrations`: Registers a user for the entire series.
  - `GET /api/series/[slug]/analytics`: Returns series performance metrics for organizers (Phase 9).
- **Dashboard API** (`/api/dashboard/overview/route.ts`):
  - `GET`: Fetches real-time SaaS dashboard metrics for the organizer (Phase 9).
- **Event Registrations API** (`/api/events/[eventId]/registrations/route.ts`, `.../[registrationId]/route.ts`):
  - `GET`: Fetches all registrations for an event (organizer).
  - `POST`: Registers the authenticated user for an event (requires TechPass).
  - `PATCH`: Approves or rejects a registration.
- **Event Attendance API** (`/api/events/[eventId]/attendance/route.ts`):
  - `POST`: Marks attendance for a specific `techpassId` if registration is approved.
- **Event Analytics API** (`/api/events/[eventId]/analytics/route.ts`):
  - `GET`: Returns aggregated statistics for an event.
- **Announcements API** (`/api/announcements/route.ts`, `/api/events/[eventId]/announcements/route.ts`):
  - `GET`: Fetches global or event-specific announcements (Phase 8).
- **Connections API** (`/api/connections/route.ts`, `.../sync/route.ts`):
  - `GET`: Returns a user's connections.
  - `POST`: Manually adds a connection.
  - `POST .../sync`: Bulk imports legacy connections.

## Frontend Pages
- **`/` (Home)**: Landing page with hero, features, and showcase sections.
- **`/login`**: Authentication sign-in page.
- **`/create`**: Page to create a TechPass profile. Uses the `<TechPass />` component (`src/components/techpass.tsx`).
- **`/profile`**: Displays the user's profile. Checks session authentication.
- **`/connections`**: Page dedicated to displaying other profiles/networking.
- **`/events`**: Public listing of events. Shows "Manage" button if the user is authenticated.
- **`/events/create`**: Form to create a new event.
- **`/events/[eventId]`**: Event details page. Displays a "Part of Series" banner if applicable.
- **`/series/[slug]`**: Event Series discovery page. Lists all child events in a timeline and allows full-series registration.
- **`/events/[eventId]/certificate`**: Generates a print-friendly attendance certificate.
- **`/events/[eventId]/edit`**: Form to edit an existing event.
- **`/dashboard`**: Global Organizer Dashboard. Contains `DashboardSidebar` for navigating sub-pages.
  - Sub-pages: `/dashboard/events`, `/dashboard/series`, `/dashboard/community`.
- **`/events/[eventId]/dashboard`**: Legacy event dashboard (migrating to `/dashboard/events/[eventId]`).
- **`/events/[eventId]/registrations`**: Organizer dashboard to view and approve/reject registrations. Expandable rows for details.
- **`/events/[eventId]/scan`**: QR Code Scanner for organizers to check-in attendees securely. Now supports manual name search.
- **`/series/create`**: Form to create a new event series.
- **`/series/[slug]/dashboard`**: Series-specific dashboard.

## Agent Instructions for Updates
Whenever you create or modify an API endpoint, a page, or a DB schema element in this repository, you **MUST** update this `AGENTS.md` file to reflect those changes so that the codebase context remains usable and accurate for future iterations.
