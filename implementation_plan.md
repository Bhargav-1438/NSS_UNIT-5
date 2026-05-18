# Supabase Migration Plan

This plan outlines the migration of the NSS Volunteer Management System backend from Base44 to Supabase.

## User Review Required

> [!IMPORTANT]
> This migration will replace the entire backend dependency. Please review the Open Questions below and provide your input before we proceed with the execution.

## Open Questions

> [!WARNING]
> 1. **Supabase Project Credentials**: Do you already have a Supabase project created? If so, I will need the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to configure the `.env` file. If not, please create one at [supabase.com](https://supabase.com) and provide the credentials.
> 2. **Authentication Flow for Volunteers**: The PRD specifies "Roll number based login" for the Volunteer Portal. Since Supabase Auth typically requires email/password, how should we handle volunteer logins? 
>    * **Option A (Simpler)**: Perform a simple database lookup on the `volunteers` table based on the roll number (no actual Supabase Auth session for volunteers).
>    * **Option B**: Automatically provision Supabase Auth users using a dummy email format (e.g., `[roll_number]@nss.local`) with a default password.
>    * Which option do you prefer?
> 3. **Excel/CSV Parsing**: The current app uses `base44.integrations.Core.ExtractDataFromUploadedFile` to parse uploaded files for importing volunteers. To replicate this without a backend function, I propose adding a client-side parser like `papaparse` (for CSV) or `xlsx` (for Excel). Is this acceptable?

## Proposed Changes

### 1. Supabase Schema Generation
We will create a SQL script to initialize the following tables:
* `volunteers`
* `events`
* `event_participation`
* We will also configure Row Level Security (RLS) and create a storage bucket for `event_photos`.

### 2. Backend Initialization
* **[NEW]** `src/api/supabaseClient.js`: Initialize the `@supabase/supabase-js` client.
* **[DELETE]** `src/api/base44Client.js`
* **[DELETE]** `src/lib/app-params.js`

### 3. Authentication Migration
* **[MODIFY]** `src/lib/AuthContext.jsx`: Replace Base44 `auth.me()` and `auth.logout()` with Supabase equivalents. Implement Admin login using email/password. Implement Volunteer login based on your answer to Open Question 2.

### 4. CRUD and Storage Migration
Replace all instances of `base44.entities` and `base44.integrations` with Supabase API calls.

#### Volunteers
* **[MODIFY]** `src/pages/Volunteers.jsx`: Migrate `Volunteer.list()`, `Volunteer.create()`, `Volunteer.update()`, and bulk import logic.

#### Events & Attendance
* **[MODIFY]** `src/pages/Events.jsx`, `src/components/events/EventForm.jsx`, `src/pages/EventReport.jsx`: Migrate Event fetching/creation logic.
* **[MODIFY]** `src/pages/Attendance.jsx`: Migrate EventParticipation queries.

#### Dashboards & Portal
* **[MODIFY]** `src/pages/Dashboard.jsx`, `src/pages/Portal.jsx`, `src/pages/VolunteerDashboard.jsx`
* **[MODIFY]** `src/components/volunteer-portal/VolunteerLeaderboard.jsx`, `src/components/volunteer-portal/VolunteerAttendanceHistory.jsx`

#### Storage
* **[MODIFY]** `src/components/events/EventPhotos.jsx`: Migrate upload/fetch logic to use Supabase Storage `event-photos` bucket instead of Base44 storage.

### 5. Dependency Cleanup
* **[MODIFY]** `package.json`: Add `@supabase/supabase-js`, `papaparse` / `xlsx`. Remove `@base44/sdk`, `@base44/vite-plugin`.
* Update `vite.config.js` to remove Base44 plugin.

---

## Verification Plan
1. Standard Vite build and ESLint checks.
2. Manual verification of Admin/Volunteer Login.
3. Test Volunteer CRUD and Event/Attendance workflows.
4. Verify photo uploads to Supabase storage.
