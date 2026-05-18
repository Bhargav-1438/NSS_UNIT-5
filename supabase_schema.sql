-- Run this script in the Supabase SQL Editor

-- 1. Create Volunteers Table
CREATE TABLE IF NOT EXISTS public.volunteers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    roll_number TEXT UNIQUE NOT NULL,
    year TEXT,
    branch TEXT,
    section TEXT,
    gender TEXT,
    blood_group TEXT,
    interested_for_blood_donation BOOLEAN DEFAULT false,
    reservation_category TEXT,
    contact_number TEXT,
    email_id TEXT,
    residential_address TEXT,
    aadhaar_number TEXT,
    nss_joining_year TEXT,
    tshirt_size TEXT,
    father_or_guardian_name TEXT,
    father_occupation TEXT,
    parents_address TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'removed')),
    total_events_attended INTEGER DEFAULT 0,
    average_work_rating NUMERIC(3,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Events Table
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_name TEXT NOT NULL,
    event_date TIMESTAMP WITH TIME ZONE,
    event_location TEXT,
    notes TEXT,
    event_status TEXT DEFAULT 'Upcoming' CHECK (event_status IN ('Upcoming', 'Completed', 'Not Held')),
    required_volunteers_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Event Participation Table
CREATE TABLE IF NOT EXISTS public.event_participation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    volunteer_id UUID NOT NULL REFERENCES public.volunteers(id) ON DELETE CASCADE,
    volunteer_roll_number TEXT,
    volunteer_name TEXT,
    registration_status TEXT DEFAULT 'Interested' CHECK (registration_status IN ('Confirmed', 'Interested', 'Withdrawn', 'Rejected')),
    attendance_status TEXT DEFAULT 'Unmarked' CHECK (attendance_status IN ('Present', 'Absent', 'Unmarked')),
    arrival_time TIME,
    work_rating INTEGER DEFAULT 0 CHECK (work_rating BETWEEN 0 AND 3),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(event_id, volunteer_id)
);

-- 4. Create Event Photos Table
CREATE TABLE IF NOT EXISTS public.event_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Setup RLS (Row Level Security)
-- For simplicity, if this is an internal app, we can allow public read/write if the anon key is used securely,
-- or we can enforce authenticated access for Admins. 
-- Assuming we want to allow the anon key full access for the client for now (as per Option A for volunteers).
-- NOTE: In production, configure proper policies!
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_participation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable all access for anon" ON public.volunteers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for anon" ON public.events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for anon" ON public.event_participation FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for anon" ON public.event_photos FOR ALL USING (true) WITH CHECK (true);

-- 6. Storage Bucket setup for event-photos
-- You'll need to create a storage bucket named 'event-photos' in the Supabase Dashboard > Storage
-- Then create a policy to allow public access to this bucket.
-- Example SQL for Storage Policies:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('event-photos', 'event-photos', true);
-- CREATE POLICY "Give anon users access to event-photos" ON storage.objects FOR ALL USING (bucket_id = 'event-photos');
