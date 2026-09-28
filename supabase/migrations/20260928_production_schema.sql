-- =========================================================================
-- BharatSetu AI - Production PostgreSQL Database Schema (Supabase)
-- Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
-- =========================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- -------------------------------------------------------------------------
-- 1. PROFILES (Citizen, Officer, and Administrator Profiles)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE, -- Foreign key to auth.users if Supabase Auth is enabled
    full_name TEXT NOT NULL,
    email TEXT,
    mobile TEXT NOT NULL UNIQUE,
    date_of_birth DATE,
    gender TEXT, -- Male, Female, Other
    state TEXT NOT NULL DEFAULT 'Telangana',
    district TEXT NOT NULL DEFAULT 'Hyderabad',
    mandal TEXT,
    village TEXT,
    pincode TEXT,
    preferred_language TEXT NOT NULL DEFAULT 'en', -- en, hi, te, ta, kn, mr, bn
    citizen_category TEXT DEFAULT 'General Citizen', -- Farmer, Student, Senior Citizen, Women Entrepreneur, Divyangjan
    role TEXT NOT NULL DEFAULT 'CITIZEN' CHECK (role IN ('CITIZEN', 'OFFICER', 'ADMIN', 'SUPER_ADMIN')),
    is_farmer BOOLEAN NOT NULL DEFAULT FALSE,
    is_student BOOLEAN NOT NULL DEFAULT FALSE,
    profile_photo_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_profiles_mobile ON public.profiles (mobile);
CREATE INDEX IF NOT EXISTS ix_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS ix_profiles_state_district ON public.profiles (state, district);

-- -------------------------------------------------------------------------
-- 2. DEPARTMENTS (Real Indian Public Administrative Entities)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    description TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    state TEXT DEFAULT 'National',
    district TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_departments_code ON public.departments (code);

-- -------------------------------------------------------------------------
-- 3. OFFICERS (Nodal Resolution Officers)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.officers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE RESTRICT,
    employee_id TEXT NOT NULL UNIQUE,
    designation TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_officers_department_id ON public.officers (department_id);
CREATE INDEX IF NOT EXISTS ix_officers_profile_id ON public.officers (profile_id);

-- -------------------------------------------------------------------------
-- 4. COMPLAINTS (Civic Grievances with Canonical Priority & SLA)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number TEXT NOT NULL UNIQUE, -- Canonical format: BS-2026-XXXXXXXX
    citizen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    assigned_officer_id UUID REFERENCES public.officers(id) ON DELETE SET NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'SUBMITTED' 
        CHECK (status IN ('SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'FIELD_VERIFICATION', 'RESOLVED', 'CLOSED', 'REJECTED')),
    priority TEXT NOT NULL DEFAULT 'MEDIUM' 
        CHECK (priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
    priority_score INTEGER NOT NULL DEFAULT 50 CHECK (priority_score >= 0 AND priority_score <= 100),
    state TEXT NOT NULL DEFAULT 'Telangana',
    district TEXT NOT NULL DEFAULT 'Hyderabad',
    mandal TEXT,
    village TEXT,
    address TEXT NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    assigned_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    sla_deadline TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_complaints_ticket_number ON public.complaints (ticket_number);
CREATE INDEX IF NOT EXISTS ix_complaints_citizen_id ON public.complaints (citizen_id);
CREATE INDEX IF NOT EXISTS ix_complaints_assigned_officer_id ON public.complaints (assigned_officer_id);
CREATE INDEX IF NOT EXISTS ix_complaints_status ON public.complaints (status);
CREATE INDEX IF NOT EXISTS ix_complaints_priority ON public.complaints (priority);
CREATE INDEX IF NOT EXISTS ix_complaints_sla_deadline ON public.complaints (sla_deadline);

-- Full-text search index on complaints
CREATE INDEX IF NOT EXISTS ix_complaints_fts ON public.complaints 
    USING gin(to_tsvector('english', title || ' ' || description || ' ' || category));

-- -------------------------------------------------------------------------
-- 5. COMPLAINT ATTACHMENTS (Images, Documents, Resolution Proofs)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaint_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_complaint_attachments_complaint ON public.complaint_attachments (complaint_id);

-- -------------------------------------------------------------------------
-- 6. COMPLAINT TIMELINE (Immutable Audit Progression)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaint_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    message TEXT NOT NULL,
    changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_complaint_timeline_complaint ON public.complaint_timeline (complaint_id);

-- -------------------------------------------------------------------------
-- 7. COMPLAINT COMMENTS (Citizen & Officer Collaborative Threads)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.complaint_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_complaint_comments_complaint ON public.complaint_comments (complaint_id);

-- -------------------------------------------------------------------------
-- 8. SCHEMES (Verified National and State Public Welfare Programs)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schemes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    department TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    benefits TEXT NOT NULL,
    eligibility JSONB NOT NULL DEFAULT '{}'::jsonb,
    documents_required JSONB NOT NULL DEFAULT '[]'::jsonb,
    application_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
    official_url TEXT NOT NULL,
    state TEXT DEFAULT 'National',
    district TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    last_verified_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_schemes_slug ON public.schemes (slug);
CREATE INDEX IF NOT EXISTS ix_schemes_category ON public.schemes (category);
CREATE INDEX IF NOT EXISTS ix_schemes_state ON public.schemes (state);
CREATE INDEX IF NOT EXISTS ix_schemes_fts ON public.schemes 
    USING gin(to_tsvector('english', name || ' ' || description || ' ' || category || ' ' || department));

-- -------------------------------------------------------------------------
-- 9. SCHEME BOOKMARKS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.scheme_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS ix_scheme_bookmarks_user ON public.scheme_bookmarks (user_id);

-- -------------------------------------------------------------------------
-- 10. NOTIFICATIONS (Citizen & Officer Alerts with Unread Counters)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- COMPLAINT_UPDATE, SLA_ALERT, SCHEME_ANNOUNCEMENT, SYSTEM
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_notifications_user_read ON public.notifications (user_id, is_read);

-- -------------------------------------------------------------------------
-- 11. FEEDBACK (Citizen Post-Resolution Satisfaction Ratings)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_feedback_complaint ON public.feedback (complaint_id);

-- -------------------------------------------------------------------------
-- 12. AUDIT LOGS (Security, Authentication & Administrative Actions)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_audit_logs_user ON public.audit_logs (user_id);
CREATE INDEX IF NOT EXISTS ix_audit_logs_action ON public.audit_logs (action);

-- -------------------------------------------------------------------------
-- 13. AI CONVERSATIONS & MESSAGES (Grounded Citizen Assistance)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Civic Consultation',
    language TEXT NOT NULL DEFAULT 'en',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_ai_conversations_user ON public.ai_conversations (user_id);

CREATE TABLE IF NOT EXISTS public.ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'gemini',
    model TEXT NOT NULL DEFAULT 'gemini-1.5-flash',
    grounded_sources JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_ai_messages_conversation ON public.ai_messages (conversation_id);

-- -------------------------------------------------------------------------
-- 14. WEATHER CACHE (Real Open-Meteo Meteorological Observations)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.weather_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location TEXT NOT NULL,
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    temperature NUMERIC(5, 2) NOT NULL,
    humidity INTEGER NOT NULL,
    rain_probability INTEGER NOT NULL,
    wind_speed NUMERIC(5, 2) NOT NULL,
    description TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'Open-Meteo Public Meteorological Model',
    observed_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_weather_cache_location ON public.weather_cache (location);
CREATE INDEX IF NOT EXISTS ix_weather_cache_expires_at ON public.weather_cache (expires_at);

-- -------------------------------------------------------------------------
-- 15. MARKET PRICES (Real Mandi Commodity Rates)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.market_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commodity TEXT NOT NULL,
    market TEXT NOT NULL,
    state TEXT NOT NULL,
    district TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    unit TEXT NOT NULL DEFAULT 'Quintal',
    source TEXT NOT NULL DEFAULT 'Agmarknet / Ministry of Agriculture Public Feed',
    observed_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_market_prices_commodity ON public.market_prices (commodity, state);
CREATE INDEX IF NOT EXISTS ix_market_prices_expires_at ON public.market_prices (expires_at);

-- -------------------------------------------------------------------------
-- 16. OTP VERIFICATIONS (Cryptographic Salted Hash Store)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.otp_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mobile TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_otp_verifications_mobile ON public.otp_verifications (mobile);
CREATE INDEX IF NOT EXISTS ix_otp_verifications_expires_at ON public.otp_verifications (expires_at);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users can view and update their own profile; Admins have full access
CREATE POLICY profiles_select_policy ON public.profiles
    FOR SELECT USING (auth.uid() = auth_user_id OR auth.role() = 'service_role');

CREATE POLICY profiles_update_policy ON public.profiles
    FOR UPDATE USING (auth.uid() = auth_user_id OR auth.role() = 'service_role');

-- 2. Schemes & Departments: Public read-only; Admins can modify
CREATE POLICY schemes_public_read ON public.schemes
    FOR SELECT USING (is_active = TRUE OR auth.role() = 'service_role');

CREATE POLICY departments_public_read ON public.departments
    FOR SELECT USING (TRUE);

-- 3. Complaints: Citizens can view their own; Officers view assigned/department; Admins view all
CREATE POLICY complaints_citizen_select ON public.complaints
    FOR SELECT USING (
        citizen_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

CREATE POLICY complaints_citizen_insert ON public.complaints
    FOR INSERT WITH CHECK (
        citizen_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

-- 4. Bookmarks & Notifications: Private to user
CREATE POLICY bookmarks_user_policy ON public.scheme_bookmarks
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

CREATE POLICY notifications_user_policy ON public.notifications
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

-- 5. AI Conversations & Messages: Private to user
CREATE POLICY ai_conversations_user_policy ON public.ai_conversations
    FOR ALL USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

CREATE POLICY ai_messages_user_policy ON public.ai_messages
    FOR ALL USING (
        conversation_id IN (
            SELECT id FROM public.ai_conversations 
            WHERE user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        )
        OR auth.role() = 'service_role'
    );

-- 6. Public Weather & Commodity Cache: Public read
CREATE POLICY weather_public_read ON public.weather_cache FOR SELECT USING (TRUE);
CREATE POLICY market_prices_public_read ON public.market_prices FOR SELECT USING (TRUE);

-- =========================================================================
-- REALTIME SUBSCRIPTIONS
-- =========================================================================
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'complaints'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'notifications'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'complaint_timeline'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.complaint_timeline;
    END IF;
END $$;

-- =========================================================================
-- SEED DATA (Real Indian Public Departments & Verified Welfare Schemes)
-- =========================================================================

-- Seed Real Departments
INSERT INTO public.departments (name, code, description, contact_email, state) VALUES
('Ministry of Road Transport and Highways / State PWD', 'DEPT_ROADS', 'Road infrastructure, pothole repairs, highway connectivity, and bridge maintenance', 'roads@bharatsetu.gov.in', 'National'),
('Department of Drinking Water and Sanitation / Jal Board', 'DEPT_WATER', 'Piped water connections under Jal Jeevan Mission, drainage, and contaminated water resolution', 'water@bharatsetu.gov.in', 'National'),
('State Electricity Regulatory Commission / DISCOM', 'DEPT_POWER', 'Grid maintenance, transformer replacement, power outages, and solar net metering', 'power@bharatsetu.gov.in', 'National'),
('Municipal Corporation & Urban Development', 'DEPT_MUNICIPAL', 'Solid waste management, garbage clearance, civic sanitation, and street lighting', 'municipal@bharatsetu.gov.in', 'National'),
('Ministry of Agriculture and Farmers Welfare', 'DEPT_AGRI', 'Crop insurance claims under PMFBY, fertilizer subsidies, PM-KISAN, and MSP operations', 'agri@bharatsetu.gov.in', 'National'),
('National Health Authority / Ministry of Health & Family Welfare', 'DEPT_HEALTH', 'Ayushman Bharat PM-JAY empanelment, hospital grievances, and Jan Aushadhi access', 'health@bharatsetu.gov.in', 'National'),
('Department of School Education and Literacy', 'DEPT_EDU', 'PM SHRI schools, National Scholarship Portal disbursements, and RTE enforcement', 'education@bharatsetu.gov.in', 'National'),
('Department of Financial Services', 'DEPT_FINANCE', 'PM Mudra Yojana, Atal Pension Yojana, PM Jan Dhan Yojana, and insurance coverage', 'finance@bharatsetu.gov.in', 'National')
ON CONFLICT (code) DO NOTHING;

-- Seed Real Verified Government Schemes with Official URLs and Verified Sources
INSERT INTO public.schemes (name, slug, department, category, description, benefits, eligibility, documents_required, application_steps, official_url, source_name, source_url, state) VALUES
(
    'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    'pm-kisan',
    'Ministry of Agriculture and Farmers Welfare',
    'Agriculture',
    'Direct income support of ₹6,000 per year transferred directly into the bank accounts of landholding farmer families across India in three equal installments.',
    'Direct annual cash transfer of ₹6,000 in three 4-monthly installments of ₹2,000 each via Direct Benefit Transfer (DBT).',
    '{"landholding": true, "occupation": "Farmer", "exclusions": ["Institutional landholders", "Income tax payers", "Constitutional post holders"]}'::jsonb,
    '["Aadhaar Card", "Land ownership records (Khata/Khesra)", "Bank Passbook with active Aadhaar seed", "Active Mobile Number"]'::jsonb,
    '["Visit official portal pmkisan.gov.in", "Click Farmers Corner and select New Farmer Registration", "Enter Aadhaar Number and State", "Fill land detail coordinates and submit e-KYC"]'::jsonb,
    'https://pmkisan.gov.in',
    'Ministry of Agriculture & Farmers Welfare, Government of India',
    'https://pmkisan.gov.in',
    'National'
),
(
    'Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana)',
    'ayushman-bharat-pmjay',
    'National Health Authority',
    'Healthcare',
    'World largest public health assurance scheme providing health cover of up to ₹5 lakh per family per year for secondary and tertiary care hospitalization.',
    'Cashless and paperless access to healthcare services up to ₹5,00,000 per family per year across over 27,000 empanelled hospitals.',
    '{"categories": ["SECC 2011 identified rural and urban families", "All senior citizens aged 70 and above irrespective of income"]}'::jsonb,
    '["Aadhaar Card", "Ration Card / Family ID", "Valid Mobile Number"]'::jsonb,
    '["Check eligibility at beneficiary.nha.gov.in", "Authenticate using mobile OTP and Aadhaar e-KYC", "Download the Ayushman Golden Card", "Show card at any empanelled public or private hospital"]'::jsonb,
    'https://pmjay.gov.in',
    'National Health Authority, Ministry of Health and Family Welfare',
    'https://pmjay.gov.in',
    'National'
),
(
    'PM Surya Ghar: Muft Bijli Yojana',
    'pm-surya-ghar-muft-bijli',
    'Ministry of New and Renewable Energy',
    'Sustainability',
    'Rooftop solar subsidy scheme providing up to 300 units of free electricity every month to 1 crore residential households in India.',
    'Direct government subsidy up to ₹78,000 for residential rooftop solar installations plus surplus power sale back to DISCOM.',
    '{"residential_household": true, "roof_ownership": true, "valid_electricity_connection": true}'::jsonb,
    '["Electricity Bill with consumer number", "Aadhaar Card", "Bank Account Passbook / Cancelled Cheque", "Proof of roof rights"]'::jsonb,
    '["Register at pmsuryaghar.gov.in", "Select DISCOM and enter consumer account number", "Apply for rooftop solar net meter", "Install through registered vendor and receive subsidy via DBT"]'::jsonb,
    'https://pmsuryaghar.gov.in',
    'Ministry of New and Renewable Energy, Government of India',
    'https://pmsuryaghar.gov.in',
    'National'
),
(
    'PM Mudra Yojana (PMMY)',
    'pm-mudra-yojana',
    'Department of Financial Services',
    'Financial Inclusion',
    'Collateral-free institutional micro-credit loans up to ₹20 lakh for non-corporate, non-farm small/micro enterprises and budding entrepreneurs.',
    'Loans categorized into Shishu (up to ₹50,000), Kishore (₹50,000 to ₹5 lakh), Tarun (₹5 lakh to ₹10 lakh), and Tarun Plus (up to ₹20 lakh) at competitive interest rates with zero collateral.',
    '{"citizenship": "Indian", "enterprise_type": "Micro/Small business, shopkeeper, artisan, service unit"}'::jsonb,
    '["Proof of Identity (Aadhaar/PAN)", "Proof of Residence", "Business Registration / Udyam Certificate", "Past 6 months bank statement"]'::jsonb,
    '["Apply online through udyamimitra.in portal", "Select category Shishu, Kishore, or Tarun", "Submit business proposal and KYC", "Receive disbursement directly into current account"]'::jsonb,
    'https://www.mudra.org.in',
    'Department of Financial Services, Ministry of Finance',
    'https://www.mudra.org.in',
    'National'
),
(
    'National Scholarship Portal (Central Sector Scheme for Students)',
    'national-scholarship-portal',
    'Department of Higher Education',
    'Education',
    'Single unified window for central, UGC, AICTE, and state merit-cum-means scholarships for school and college students.',
    'Direct scholarship allowance ranging from ₹12,000 to ₹50,000 per annum paid directly to students via Aadhaar-linked DBT.',
    '{"min_marks_percent": 80, "annual_family_income_max": 450000, "course": "Recognized undergraduate/postgraduate degree"}'::jsonb,
    '["Aadhaar Card", "Previous year academic mark sheets", "Income Certificate from Tehsildar", "Bonafide Student Certificate from College"]'::jsonb,
    '["Register on scholarships.gov.in using OTR (One Time Registration)", "Fill student academic profile", "Upload institutional bonafide proof", "Institute verifies online before ministry approval"]'::jsonb,
    'https://scholarships.gov.in',
    'Ministry of Electronics & Information Technology, Government of India',
    'https://scholarships.gov.in',
    'National'
)
ON CONFLICT (slug) DO NOTHING;
