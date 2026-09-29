-- =========================================================================
-- BharatSetu AI - Healthcare Module Database Schema
-- Challenge: PS-15: Open Innovation for Viksit Bharat 2047
-- =========================================================================

-- 1. HEALTH FACILITIES
CREATE TABLE IF NOT EXISTS public.health_facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    facility_type TEXT NOT NULL, -- AIIMS, District Hospital, Community Health Centre, Primary Health Centre, Specialized Institute
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    mandal TEXT,
    address TEXT NOT NULL,
    pincode TEXT NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    phone TEXT,
    emergency_available BOOLEAN NOT NULL DEFAULT FALSE,
    opd_available BOOLEAN NOT NULL DEFAULT TRUE,
    source TEXT NOT NULL DEFAULT 'National Health Portal (NHP) / MoHFW',
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_health_facilities_state_district ON public.health_facilities (state, district);
CREATE INDEX IF NOT EXISTS ix_health_facilities_pincode ON public.health_facilities (pincode);
CREATE INDEX IF NOT EXISTS ix_health_facilities_type ON public.health_facilities (facility_type);
CREATE INDEX IF NOT EXISTS ix_health_facilities_emergency ON public.health_facilities (emergency_available);

-- 2. JAN AUSHADHI KENDRAS
CREATE TABLE IF NOT EXISTS public.jan_aushadhi_kendras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kendra_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    district TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    phone TEXT,
    operating_hours TEXT DEFAULT '08:00 AM - 09:00 PM',
    source TEXT NOT NULL DEFAULT 'Pharmaceuticals & Medical Devices Bureau of India (PMBI)',
    official_url TEXT NOT NULL DEFAULT 'http://janaushadhi.gov.in/',
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_jan_aushadhi_state_district ON public.jan_aushadhi_kendras (state, district);
CREATE INDEX IF NOT EXISTS ix_jan_aushadhi_pincode ON public.jan_aushadhi_kendras (pincode);

-- 3. HEALTH SERVICES
CREATE TABLE IF NOT EXISTS public.health_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    benefits TEXT NOT NULL,
    delivery_mode TEXT NOT NULL,
    official_portal TEXT,
    source TEXT NOT NULL DEFAULT 'Ministry of Health and Family Welfare (MoHFW)',
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. HEALTH SCHEMES
CREATE TABLE IF NOT EXISTS public.health_schemes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'National',
    eligibility JSONB NOT NULL DEFAULT '{}'::jsonb,
    eligibility_indicators JSONB NOT NULL DEFAULT '[]'::jsonb,
    documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    benefits TEXT NOT NULL,
    official_url TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'MoHFW / NHA',
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_health_schemes_slug ON public.health_schemes (slug);

-- 5. HEALTH GRIEVANCES
CREATE TABLE IF NOT EXISTS public.health_grievances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number TEXT NOT NULL UNIQUE, -- BS-HLTH-2026-XXXXXXXX
    citizen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    facility_name TEXT NOT NULL,
    facility_id UUID REFERENCES public.health_facilities(id) ON DELETE SET NULL,
    category TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (severity IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    description TEXT NOT NULL,
    location_address TEXT NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    photo_url TEXT,
    status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('SUBMITTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    priority TEXT NOT NULL DEFAULT 'HIGH',
    priority_score INTEGER NOT NULL DEFAULT 75,
    sla_hours INTEGER NOT NULL DEFAULT 48,
    sla_deadline TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_health_grievances_citizen ON public.health_grievances (citizen_id);
CREATE INDEX IF NOT EXISTS ix_health_grievances_ticket ON public.health_grievances (ticket_number);

-- RLS POLICIES
ALTER TABLE public.health_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jan_aushadhi_kendras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_grievances ENABLE ROW LEVEL SECURITY;

CREATE POLICY health_facilities_public_read ON public.health_facilities FOR SELECT USING (TRUE);
CREATE POLICY jan_aushadhi_public_read ON public.jan_aushadhi_kendras FOR SELECT USING (TRUE);
CREATE POLICY health_services_public_read ON public.health_services FOR SELECT USING (TRUE);
CREATE POLICY health_schemes_public_read ON public.health_schemes FOR SELECT USING (TRUE);

CREATE POLICY health_grievances_citizen_select ON public.health_grievances
    FOR SELECT USING (
        citizen_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

CREATE POLICY health_grievances_citizen_insert ON public.health_grievances
    FOR INSERT WITH CHECK (
        citizen_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );
