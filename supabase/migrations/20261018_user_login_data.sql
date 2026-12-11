-- =========================================================================
-- BharatSetu AI - User Login Data & Active Sessions Schema
-- Challenge: PS-15: Open Innovation for Viksit Bharat 2047
-- =========================================================================

-- 1. ADD LOGIN TRACKING COLUMNS TO PROFILES
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login_ip TEXT;

-- 2. USER LOGINS (User Authentication & Login Audit Trail)
CREATE TABLE IF NOT EXISTS public.user_logins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    mobile TEXT NOT NULL,
    login_method TEXT NOT NULL DEFAULT 'OTP_WHATSAPP' 
        CHECK (login_method IN ('OTP_WHATSAPP', 'OTP_SMS', 'PASSWORD', 'SESSION_REFRESH')),
    status TEXT NOT NULL DEFAULT 'SUCCESS' 
        CHECK (status IN ('SUCCESS', 'FAILED')),
    failure_reason TEXT,
    ip_address TEXT,
    user_agent TEXT,
    device_type TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_user_logins_user_id ON public.user_logins (user_id);
CREATE INDEX IF NOT EXISTS ix_user_logins_mobile ON public.user_logins (mobile);
CREATE INDEX IF NOT EXISTS ix_user_logins_created_at ON public.user_logins (created_at DESC);
CREATE INDEX IF NOT EXISTS ix_user_logins_status ON public.user_logins (status);

-- 3. ACTIVE SESSIONS (User Active Login Sessions & Remote Logout)
CREATE TABLE IF NOT EXISTS public.active_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_token_hash TEXT NOT NULL UNIQUE,
    ip_address TEXT,
    user_agent TEXT,
    device_type TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS ix_active_sessions_user_id ON public.active_sessions (user_id);
CREATE INDEX IF NOT EXISTS ix_active_sessions_token_hash ON public.active_sessions (session_token_hash);
CREATE INDEX IF NOT EXISTS ix_active_sessions_is_active ON public.active_sessions (is_active);

-- 4. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.user_logins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.active_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_logins_citizen_select ON public.user_logins;
CREATE POLICY user_logins_citizen_select ON public.user_logins
    FOR SELECT USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

DROP POLICY IF EXISTS user_logins_service_all ON public.user_logins;
CREATE POLICY user_logins_service_all ON public.user_logins
    FOR ALL USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS active_sessions_citizen_select ON public.active_sessions;
CREATE POLICY active_sessions_citizen_select ON public.active_sessions
    FOR SELECT USING (
        user_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid())
        OR auth.role() = 'service_role'
    );

DROP POLICY IF EXISTS active_sessions_service_all ON public.active_sessions;
CREATE POLICY active_sessions_service_all ON public.active_sessions
    FOR ALL USING (auth.role() = 'service_role');

-- 5. REALTIME PUBLICATION
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' AND tablename = 'user_logins'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.user_logins;
    END IF;
END $$;
