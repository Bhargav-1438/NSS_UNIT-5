# NSS Unit-5 Volunteer Management System

## Product Requirements Document (PRD)

---

# 1. PROJECT OVERVIEW

## Project Name

NSS Unit-5 Volunteer Management System

## Project Type

Web-based volunteer management platform for college NSS unit operations.

## Current Status

* Frontend successfully migrated from Base44 to local React/Vite environment.
* UI and navigation working locally.
* Existing backend logic still partially dependent on Base44 SDK.
* Database migration pending.

## Primary Goal

Build a stable, lightweight, production-ready NSS volunteer management system with:

* Admin portal
* Volunteer portal
* Attendance management
* Event management
* Volunteer database management
* Photo/event records

The system should prioritize:

* reliability
* clean workflow
* fast operations
* maintainability

NOT excessive AI features or unnecessary complexity.

---

# 2. TECH STACK

## Current Frontend Stack

* React
* Vite
* Tailwind CSS
* React Router DOM
* TanStack React Query
* Radix UI
* Lucide Icons

## Current State

Frontend is running locally.
Pages, components, routes, and UI structure are functional.

## Planned Backend Migration

Migrate from Base44 backend to:

## Preferred Backend

Supabase

## Planned Services

* PostgreSQL database
* Supabase authentication
* Supabase storage for event photos
* Supabase APIs

---

# 3. CORE SYSTEM MODULES

## Module 1 — Admin Portal

Purpose:
Allow NSS coordinators/admins to manage volunteers, events, attendance, and reports.

### Features

* Admin login
* Dashboard overview
* Volunteer management
* Event management
* Attendance management
* Event reports
* Photo uploads

---

## Module 2 — Volunteer Portal

Purpose:
Allow volunteers to access their NSS activity data.

### Features

* Roll number login
* Personal dashboard
* Attendance history
* Event gallery
* Leaderboard
* Editable profile fields

---

# 4. DATABASE DESIGN

## Entity 1 — Volunteers

### Table Name

volunteers

### Fields

* id
* name
* roll_number
* year
* branch
* section
* gender
* blood_group
* interested_for_blood_donation
* reservation_category
* contact_number
* email_id
* residential_address
* aadhaar_number
* nss_joining_year
* tshirt_size
* father_or_guardian_name
* father_occupation
* parents_address
* status
* total_events_attended
* average_work_rating
* created_at

### Notes

* roll_number must be unique
* status values: active / removed
* total_events_attended and average_work_rating should auto-update

---

## Entity 2 — Events

### Table Name

events

### Fields

* id
* event_name
* event_date
* event_location
* notes
* event_status
* required_volunteers_count
* created_at

### Event Status Values

* Upcoming
* Completed
* Not Held

---

## Entity 3 — Event Participation

### Table Name

event_participation

### Fields

* id
* event_id
* volunteer_id
* volunteer_roll_number
* volunteer_name
* registration_status
* attendance_status
* arrival_time
* work_rating
* created_at

### Registration Status Values

* Confirmed
* Interested
* Withdrawn
* Rejected

### Attendance Status Values

* Present
* Absent
* Unmarked

---

## Entity 4 — Event Photos

### Storage

Supabase Storage bucket

### Fields

* id
* event_id
* photo_url
* uploaded_at

---

# 5. ADMIN WORKFLOWS

## Volunteer Management Workflow

### Features

* Add volunteer
* Edit volunteer
* Soft remove volunteer
* Search volunteers
* Filter volunteers
* Bulk import volunteers

### Validation Rules

* No duplicate roll numbers
* Required fields validation
* Only active volunteers selectable for events

---

## Event Creation Workflow

### Process

1. Admin creates event
2. Admin selects required volunteer count
3. Admin selects confirmed volunteers
4. Event gets created
5. Participation records created automatically

### Requirements

* Search volunteers while selecting
* Multiple volunteer selection
* Selected volunteer chips display
* Event editing support

---

## Attendance Workflow

### Attendance Logic

Attendance should work similar to ERP systems.

### Features

* Individual attendance marking
* Radio button system
* Bulk actions:

  * All Present
  * All Absent
  * Not Held

### Important Business Rule

Only confirmed volunteers for that event should appear in attendance.

Volunteers who were not selected for an event should NOT be marked absent.

### Attendance Features

* Auto-record arrival time
* Work rating system
* Progress tracking
* Attendance search

### Work Rating Values

* 0 = No work
* 1 = Just present
* 2 = Normal work
* 3 = Excellent work

---

## Event Reports

### Features

* Attendance summary
* Present/Absent counts
* Volunteer list
* Ratings display
* Event photo gallery

---

# 6. VOLUNTEER PORTAL WORKFLOWS

## Volunteer Login

### Login Method

Roll number based login.

### Flow

1. Volunteer enters roll number
2. Match volunteer record
3. Open volunteer dashboard

---

## Volunteer Dashboard

### Features

* Attendance stats
* Event participation stats
* Average rating
* Attendance percentage
* Profile display

---

## Attendance History

### Features

* Event-wise attendance records
* Arrival time display
* Work ratings
* Attendance percentage

---

## Event Gallery

### Features

* Event photos
* Lightbox view
* Download support

---

## Leaderboard

### Features

* Top volunteers
* Volunteer ranking
* Attendance score
* Rating score
* Punctuality score

### Scoring Logic

Final Score =
(eventsAttended × 5)

* (averageWorkRating × 3)
* (averagePunctuality × 2)

---

# 7. SECURITY REQUIREMENTS

## Current Situation

Current Base44 auth is client-side only.

## Required Improvements

* Proper admin authentication
* Secure volunteer session handling
* Protected admin routes
* Secure database access
* Environment variables for keys

---

# 8. PERFORMANCE REQUIREMENTS

## Priorities

* Lightweight frontend
* Fast page loads
* Minimal unnecessary dependencies
* Optimized attendance operations
* Mobile responsive UI

## Avoid

* Heavy animations
* Unnecessary AI integrations
* Complex visual effects
* Large frontend bundles

---

# 9. MIGRATION REQUIREMENTS

## Current Situation

Current frontend still contains Base44 SDK integrations.

## Migration Goal

Replace:

* Base44 SDK
* Base44 entity calls
* Base44 storage
* Base44 auth

With:

* Supabase database
* Supabase auth
* Supabase storage
* Custom API services

---

# 10. EXPECTED AI ASSISTANCE TASKS

The AI assistant (Antigravity or similar) should help with:

## Backend Migration

* Generate Supabase schema
* Create SQL tables
* Create relationships
* Create storage buckets

## Frontend Refactoring

* Replace Base44 APIs
* Rewrite CRUD operations
* Rewrite auth flow
* Replace upload logic

## Architecture Stabilization

* Improve code structure
* Reduce dependency issues
* Improve maintainability
* Optimize performance

---

# 11. CURRENT PROJECT STATUS

## Completed

* UI structure
* Routing
* Admin portal pages
* Volunteer portal pages
* Attendance workflow
* Event workflow
* Dashboard UI
* Local frontend setup
* Base44 code migration to local environment

## In Progress

* Database integration
* Backend migration
* Authentication stabilization

## Pending

* Supabase integration
* Production deployment
* Final testing
* Data migration

---

# 12. FINAL PRODUCT GOAL

The final system should behave like a professional internal NSS management platform used by:

* Programme Officers
* NSS Coordinators
* Student Volunteers

The platform should be:

* practical
* stable
* easy to use
* mobile responsive
* maintainable
* scalable for future NSS batches

Focus should remain on:

* operational efficiency
* volunteer management
* attendance management
* event documentation

NOT unnecessary complexity.
