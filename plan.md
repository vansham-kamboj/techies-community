# Techies Community
## Event Management System Implementation Plan

> Version: 2.0
> Database: Neon PostgreSQL
> Authentication: Google OAuth (existing)
> Existing Modules: TechPass, Connections Hub
> Goal: Transform Techies Community into a complete Community Management Platform.

---

# Objective

Build an integrated Event Management System that allows organizers to:

- Create and manage events
- Accept registrations
- Approve or reject attendees
- Mark attendance using TechPass QR
- View analytics
- Manage networking after events

The implementation must extend the existing project without breaking any current functionality.

---

# Existing Features

The following modules already exist and must remain compatible:

- Google Authentication
- User Profiles
- TechPass
- TechPass QR Code
- Connections Hub
- Neon Database
- Existing Dashboard

Do not rewrite these modules unless required for integration.

---

# Core Architecture

## Identity

Google Login is the single authentication method.

Every authenticated user has one TechPass.

TechPass is the permanent digital identity throughout the platform.

Never generate separate identity cards for events.

---

## Attendance Identity

Attendance must always use:

TechPass ID

Never generate event-specific QR codes.

The workflow is:

User Login
↓

TechPass
↓

Register Event
↓

Approval
↓

Scan TechPass
↓

Attendance

---

# Phase 1
## Foundation & Database

Goal

Prepare the architecture for event management.

Tasks

- Review current project structure
- Review authentication flow
- Review TechPass implementation
- Review QR implementation
- Review Connections Hub
- Create reusable services
- Create reusable interfaces
- Create Event module
- Create Organizer module
- Add navigation routes
- Create database migrations

Database Tables

events

event_registrations

event_attendance

event_roles

event_speakers

Indexes

- Event ID
- User ID
- TechPass ID
- Status

Deliverables

- Database schema
- Services
- Repositories
- Shared models

No UI implementation in this phase.

---

# Phase 2
## Event Management

Goal

Allow organizers to create and manage events.

Features

- Create Event
- Edit Event
- Delete Event
- Archive Event
- Publish Event
- Draft Mode
- Event Banner
- Date
- Time
- Venue
- Google Maps
- Capacity
- Registration Deadline
- Event Type
- Visibility
- Speaker List

Statuses

Draft

Published

Registration Open

Registration Closed

Completed

Archived

Deliverables

Complete event CRUD.

---

# Phase 3
## Registration System

Goal

Allow logged-in users to register using TechPass.

Workflow

Google Login

↓

TechPass

↓

Register

↓

Pending Approval

Features

- Register button
- Auto-fill TechPass data
- Capacity validation
- Duplicate prevention
- Deadline validation
- Cancel registration
- View registration status

Registration Status

Pending

Approved

Rejected

Cancelled

Waitlisted (future)

Deliverables

Complete registration flow.

---

# Phase 4
## Approval Workflow

Goal

Organizer approval system.

Organizer Features

- Pending list
- Approve
- Reject
- Add notes
- Bulk approve
- Bulk reject
- Filters
- Search

Approval History

Store

- Approved By
- Time
- Notes

Deliverables

Complete approval dashboard.

---

# Phase 5
## QR Attendance

Goal

Reuse TechPass for attendance.

Workflow

Scan TechPass

↓

Read TechPass ID

↓

Locate Registration

↓

Verify Approval

↓

Mark Attendance

↓

Save Timestamp

Validation

- Registration exists
- Approved
- Not already checked in

Scanner Messages

Welcome

Already Checked In

Registration Pending

Registration Rejected

Registration Not Found

Deliverables

Attendance system.

---

# Phase 6
## Organizer Dashboard

Dashboard Widgets

- Total Registrations
- Approved
- Pending
- Rejected
- Checked In
- Remaining Seats
- Attendance Percentage

Charts

- Registration Timeline
- Attendance Timeline
- College Distribution
- Expertise Distribution

Exports

- CSV
- Excel

Deliverables

Organizer dashboard.

---

# Phase 7
## Networking

Goal

Automatically build networking after events.

Features

Successful attendance automatically creates or updates a connection in Connections Hub.

Users can:

- View attendee TechPass
- Save contact
- Open social profiles

Organizer Features

- View attendee list
- Search attendees
- Export attendees

Deliverables

Integrated networking.

---

# Phase 8
## Polish

Certificates

Generate certificates only for checked-in attendees.

Future Features

- Waitlists
- Feedback forms
- Event reminders
- Announcements
- Volunteer management
- Session scheduling
- Community points
- Badges
- Leaderboards
- Notifications

---

# Database Relationships

users
    │
    ├── 1 → 1 techpass
    │
    ├── 1 → many registrations
    │
    └── 1 → many attendance_records

events
    │
    ├── 1 → many registrations
    │
    ├── 1 → many attendance_records
    │
    └── 1 → many organizers

registrations
    │
    └── belongs to one event and one user

attendance_records
    │
    └── belongs to one registration

---

# Permissions

## Member

- Login
- Create TechPass
- Register for events
- View registrations
- View attendance history

## Event Organizer

- Manage assigned events
- Approve registrations
- Reject registrations
- Scan attendance
- View analytics

## Super Admin

- Full access
- Manage all organizers
- Manage all events
- Global analytics

---

# Development Rules

- Never rewrite working modules.
- Extend existing functionality.
- Keep TechPass as the single digital identity.
- Do not create event-specific identity cards.
- Always use the authenticated Google user as the owner of a TechPass.
- Use Neon PostgreSQL as the source of truth.
- Encapsulate database access in repositories/services rather than querying directly from UI components.
- Keep UI, business logic, and database logic separated.
- Build and test one phase completely before starting the next.
- Maintain backward compatibility whenever possible.