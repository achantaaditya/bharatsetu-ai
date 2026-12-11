import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { DEMO_CATEGORIES } from "@/lib/demo-data";
import { calculatePriorityScore } from "@/lib/priority";
import {
  sendOtp,
  verifyOtp,
  signSessionToken,
  verifySessionToken,
  normalizeIndianMobile
} from "@/lib/server/otp-service";
import {
  getUserByMobile,
  getUserById,
  storePendingRegistration,
  createOrUpdateUserFromMobile
} from "@/lib/server/user-store";
import { db } from "@/lib/db";
import { fetchDistrictWeather } from "@/lib/adapters/weather";
import { fetchMandiPrices } from "@/lib/adapters/agriculture";
import { processAIChat } from "@/lib/ai/provider";
import { createAdminClient } from "@/lib/supabase/server";
import { runDatabaseMigrations } from "@/lib/db/migrate";

function getDeviceType(userAgent: string): string {
  const ua = (userAgent || "").toLowerCase();
  if (ua.includes("mobile") || ua.includes("android") || ua.includes("iphone")) return "Mobile";
  if (ua.includes("tablet") || ua.includes("ipad")) return "Tablet";
  if (ua.includes("macintosh") || ua.includes("windows") || ua.includes("linux")) return "Desktop";
  return "Web / API";
}

const BACKEND_URL = process.env.BACKEND_URL;

async function proxyToBackend(req: NextRequest, path: string[]) {
  if (!BACKEND_URL) return null;
  const pathStr = path.join("/");
  // Never proxy authentication, SMS diagnostics, or health endpoints to external backend
  if (
    pathStr.startsWith("auth/") ||
    pathStr.startsWith("admin/sms-") ||
    pathStr === "health"
  ) {
    return null;
  }
  const url = `${BACKEND_URL}/api/v1/${pathStr}${req.nextUrl.search}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const headers = new Headers(req.headers);
    headers.delete("host");

    const body = req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined;

    const resp = await fetch(url, {
      method: req.method,
      headers,
      body,
      signal: controller.signal
    });
    clearTimeout(timeout);

    const data = await resp.text();
    return new NextResponse(data, {
      status: resp.status,
      headers: { "Content-Type": resp.headers.get("Content-Type") || "application/json" }
    });
  } catch {
    return null; // Fall through to internal handler
  }
}

export async function handleApiGet(req: NextRequest, path: string[]) {
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");

  // 1. Health check
  if (endpoint === "health") {
    let supabasePing = "NOT_CONFIGURED";
    if (db.isUsingSupabase()) {
      try {
        const admin = createAdminClient();
        if (admin) {
          const { error } = await admin
            .from("departments")
            .select("count", { count: "exact", head: true });
          if (!error) {
            supabasePing = "CONNECTED";
          } else {
            supabasePing = `ERROR: ${error.message}`;
          }
        }
      } catch (e: any) {
        supabasePing = `EXCEPTION: ${e?.message || "unknown"}`;
      }
    }

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      platform: "BharatSetu AI Production Serverless Engine",
      challenge: "PS-15: Viksit Bharat 2047 Open Innovation Challenge",
      database_mode: db.isUsingSupabase() ? "SUPABASE_POSTGRES_CONNECTED" : "RESILIENT_MODE",
      supabase: {
        configured: db.isUsingSupabase(),
        status: supabasePing
      }
    });
  }

  // 2. Auth / Me & User Profile (GET)
  if (endpoint === "auth/me" || endpoint === "profile" || endpoint === "users/profile") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value || "";
    }
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    let user = await db.profiles.getById(payload.userId);
    if (!user && payload.mobile) {
      user = await db.profiles.getByMobile(payload.mobile);
    }
    if (!user) {
      return NextResponse.json(
        { error: "User profile not found in database. Please log in again." },
        { status: 404 }
      );
    }
    return NextResponse.json(user);
  }

  // Auth - Login History (GET)
  if (endpoint === "auth/login-history") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value || "";
    }
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 25;
    const history = await db.logins.listLoginHistory(payload.userId || payload.mobile, limit);
    return NextResponse.json({
      success: true,
      logins: history
    });
  }

  // Auth - Active Sessions (GET)
  if (endpoint === "auth/sessions") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value || "";
    }
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const sessions = await db.logins.getActiveSessions(payload.userId);
    return NextResponse.json({
      success: true,
      sessions
    });
  }

  // 3. Health Endpoints (GET)
  if (endpoint === "health/facilities") {
    const state = req.nextUrl.searchParams.get("state") || undefined;
    const district = req.nextUrl.searchParams.get("district") || undefined;
    const mandal = req.nextUrl.searchParams.get("mandal") || undefined;
    const pincode = req.nextUrl.searchParams.get("pincode") || undefined;
    const facility_type = req.nextUrl.searchParams.get("facility_type") || undefined;
    const emergencyParam = req.nextUrl.searchParams.get("emergency_available");
    const emergency_available = emergencyParam !== null ? emergencyParam === "true" : undefined;
    const search = req.nextUrl.searchParams.get("search") || undefined;

    const facilities = await db.health.listFacilities({
      state,
      district,
      mandal,
      pincode,
      facility_type,
      emergency_available,
      search
    });
    return NextResponse.json(facilities);
  }

  if (endpoint.startsWith("health/facilities/")) {
    const parts = endpoint.split("/");
    const id = parts[2];
    const facility = await db.health.getFacilityById(id);
    if (facility) return NextResponse.json(facility);
    return NextResponse.json({ error: "Health facility not found" }, { status: 404 });
  }

  if (endpoint === "health/janaushadhi") {
    const state = req.nextUrl.searchParams.get("state") || undefined;
    const district = req.nextUrl.searchParams.get("district") || undefined;
    const pincode = req.nextUrl.searchParams.get("pincode") || undefined;
    const search = req.nextUrl.searchParams.get("search") || undefined;

    const kendras = await db.health.listJanAushadhi({
      state,
      district,
      pincode,
      search
    });
    return NextResponse.json(kendras);
  }

  if (endpoint === "health/schemes") {
    const schemes = await db.health.listSchemes();
    return NextResponse.json(schemes);
  }

  if (endpoint === "health/services") {
    const services = await db.health.listServices();
    return NextResponse.json(services);
  }

  if (endpoint === "health/abha/info") {
    return NextResponse.json({
      title: "Ayushman Bharat Health Account (ABHA)",
      subtitle: "Your Digital Health Identity under Ayushman Bharat Digital Mission (ABDM)",
      description: "ABHA is a 14-digit number that uniquely identifies you as a participant in India's digital healthcare ecosystem. It establishes a strong, verifiable identity across participating public and private hospitals, diagnostic labs, and pharmacies.",
      benefits: [
        "Unique & Trustworthy Identity: Recognized across healthcare providers throughout India.",
        "Consolidated Health Records: Link lab reports, prescriptions, and discharge summaries in one secure health locker.",
        "Seamless OPD Registration: Scan-and-Share QR code eliminates long queues at hospital registration counters.",
        "Informed & Explicit Consent: You control who accesses your health records and for how long. No access is granted without OTP or biometric authorization.",
        "Paperless & Portable: Access your longitudinal medical history anytime, anywhere across state borders."
      ],
      official_url: "https://abha.abdm.gov.in/",
      registration_steps: [
        "1. Visit the official ABDM portal at abha.abdm.gov.in or open the ABHA Mobile App.",
        "2. Choose registration via Aadhaar (recommended) or Driving License.",
        "3. Enter your 12-digit Aadhaar number and authenticate via UIDAI OTP sent to your linked mobile.",
        "4. Choose your personalized ABHA address (e.g. yourname@abdm).",
        "5. Instantly download your official ABHA Digital Card with QR code."
      ],
      compliance_notice: "BharatSetu AI adheres strictly to the Digital Personal Data Protection (DPDP) Act 2023. We never store your Aadhaar or ABHA credentials without explicit session consent."
    });
  }

  // 4. Schemes & Services
  if (endpoint === "schemes" || endpoint === "services") {
    const category = req.nextUrl.searchParams.get("category") || undefined;
    const state = req.nextUrl.searchParams.get("state") || undefined;
    const search = req.nextUrl.searchParams.get("search") || undefined;
    const schemes = await db.schemes.list({ category, state, search });
    return NextResponse.json(schemes);
  }
  if (endpoint === "services/categories/all" || endpoint === "complaints/categories/all") {
    return NextResponse.json(DEMO_CATEGORIES);
  }
  if (endpoint.startsWith("schemes/")) {
    const id = path[1];
    const item = await db.schemes.getBySlugOrId(id);
    if (item) return NextResponse.json(item);
    return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
  }
  if (endpoint.startsWith("services/")) {
    const id = path[1];
    const item = await db.schemes.getBySlugOrId(id);
    if (item) return NextResponse.json(item);
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // 4. Complaints
  if (endpoint === "complaints") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get("status") || undefined;
    const priority = req.nextUrl.searchParams.get("priority") || undefined;
    const category = req.nextUrl.searchParams.get("category_id") || undefined;
    const search = req.nextUrl.searchParams.get("search")?.toLowerCase() || undefined;

    // Strict citizen data isolation: Citizens can ONLY view their own complaints
    let citizen_id: string | undefined = payload.userId;
    if (payload.role === "ADMIN" || payload.role === "OFFICER" || payload.role === "SUPER_ADMIN") {
      citizen_id = req.nextUrl.searchParams.get("citizen_id") || undefined;
    }

    const list = await db.complaints.list({ status, priority, category, search, citizen_id });
    return NextResponse.json(list);
  }
  if (endpoint.startsWith("complaints/")) {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const id = path[1];
    const item = await db.complaints.getByIdOrTicket(id);
    if (!item) {
      return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
    }

    // Citizen can ONLY view their own complaint
    if (payload.role === "CITIZEN" && item.citizen_id !== payload.userId) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to view this grievance." }, { status: 403 });
    }

    return NextResponse.json(item);
  }

  // 5. Analytics & Dashboard Metrics
  if (endpoint === "analytics/impact") {
    const metrics = await db.analytics.getImpactMetrics();
    return NextResponse.json(metrics);
  }
  if (endpoint === "analytics/citizen" || endpoint === "dashboard/stats") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }
    const data = await db.analytics.getCitizenMetrics(payload.userId);
    return NextResponse.json(data);
  }
  if (endpoint === "dashboard/recent-grievances") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }
    const userComplaints = await db.complaints.list({ citizen_id: payload.userId });
    return NextResponse.json(userComplaints.slice(0, 5));
  }
  if (endpoint === "dashboard/categories") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }
    const metrics = await db.analytics.getCitizenMetrics(payload.userId);
    return NextResponse.json(metrics?.category_distribution || []);
  }
  if (endpoint === "analytics/officer") {
    const data = await db.analytics.getOfficerMetrics();
    return NextResponse.json(data);
  }
  if (endpoint === "analytics/admin") {
    const data = await db.analytics.getAdminMetrics();
    return NextResponse.json(data);
  }

  // 6. Notifications
  if (endpoint === "notifications") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }
    const notifs = await db.notifications.listForUser(payload.userId);
    return NextResponse.json(notifs);
  }

  // 7. Weather Adapter (Open-Meteo Real Data)
  if (endpoint === "weather") {
    const district = req.nextUrl.searchParams.get("district") || "Hyderabad";
    const weather = await fetchDistrictWeather(district);
    return NextResponse.json(weather);
  }

  // 8. Agriculture Prices (Agmarknet Mandi Rates)
  if (endpoint === "agriculture/prices") {
    const state = req.nextUrl.searchParams.get("state") || undefined;
    const commodity = req.nextUrl.searchParams.get("commodity") || undefined;
    const prices = await fetchMandiPrices(state, commodity);
    return NextResponse.json(prices);
  }

  // 9. Admin Database Migration
  if (endpoint === "admin/migrate") {
    const result = await runDatabaseMigrations();
    return NextResponse.json(result, { status: result.success ? 200 : 500 });
  }

  // 10. Admin SMS Provider Diagnostics
  if (endpoint === "admin/sms-diagnostics" || endpoint === "auth/sms-status") {
    const { getSmsProvider, getSmsConfigAudit } = await import("@/lib/server/sms-provider");
    const diagnostics = getSmsProvider().getDiagnostics();
    const audit = getSmsConfigAudit();
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      platform: "BharatSetu AI Production SMS Engine",
      config_audit: {
        "SMS_PROVIDER configured": audit.SMS_PROVIDER_configured,
        "SMS_API_KEY configured": audit.SMS_API_KEY_configured,
        "WAKIT_API_KEY configured": audit.WAKIT_API_KEY_configured,
        "OTP_DEMO_MODE": audit.OTP_DEMO_MODE,
        "environment": audit.environment,
        "active_provider": audit.active_provider
      },
      diagnostics
    });
  }

  // Get Notification Preferences
  if (endpoint === 'notifications/preferences') {
    let token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (!token) token = req.cookies.get('bharatsetu_token')?.value || '';
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Session expired or invalid' }, { status: 401 });
    }
    
    try {
      const supabase = createAdminClient();
      if (supabase) {
        const { data } = await supabase.from('notification_preferences')
          .select('*')
          .eq('user_id', payload.userId)
          .single();
        if (data) return NextResponse.json(data);
      }
      // Return defaults if no preferences saved yet
      return NextResponse.json({
        push_enabled: true,
        email_enabled: true,
        sms_enabled: false,
        complaint_updates: true,
        application_updates: true,
        healthcare_updates: true,
        service_alerts: true
      });
    } catch {
      return NextResponse.json({
        push_enabled: true,
        email_enabled: true,
        sms_enabled: false,
        complaint_updates: true,
        application_updates: true,
        healthcare_updates: true,
        service_alerts: true
      });
    }
  }

  // Notification Unread Count
  if (endpoint === 'notifications/unread-count') {
    let token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (!token) token = req.cookies.get('bharatsetu_token')?.value || '';
    if (!token) {
      return NextResponse.json({ count: 0 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ count: 0 });
    }
    
    try {
      const supabase = createAdminClient();
      if (supabase) {
        const { count } = await supabase.from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', payload.userId)
          .eq('is_read', false);
        return NextResponse.json({ count: count || 0 });
      }
      return NextResponse.json({ count: 0 });
    } catch {
      return NextResponse.json({ count: 0 });
    }
  }

  return NextResponse.json({ message: "BharatSetu API route active" });
}

async function handleProfileUpdate(req: NextRequest, body: any) {
  let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
  if (!token) {
    return NextResponse.json({ success: false, error: "Authentication required to update profile." }, { status: 401 });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return NextResponse.json({ success: false, error: "Session expired or invalid." }, { status: 401 });
  }

  // Strict Privilege Escalation Protection:
  // Reject ANY role modification if requested role differs from payload.role (or if non-admin tries to change role)
  if (body.role && body.role !== payload.role) {
    return NextResponse.json(
      { success: false, error: "Privilege escalation forbidden: Account role cannot be modified." },
      { status: 403 }
    );
  }

  const userId = payload.userId;
  const permittedUpdates: Record<string, any> = {};

  if (typeof body.full_name === "string" && body.full_name.trim()) {
    permittedUpdates.full_name = body.full_name.trim();
  }
  if (typeof body.email === "string" && body.email.trim()) {
    permittedUpdates.email = body.email.trim();
  }

  const state = body.profile?.state ?? body.state;
  if (typeof state === "string" && state.trim()) {
    permittedUpdates.state = state.trim();
  }

  const district = body.profile?.district ?? body.district;
  if (typeof district === "string" && district.trim()) {
    permittedUpdates.district = district.trim();
  }

  const mandal = body.profile?.mandal ?? body.mandal;
  if (typeof mandal === "string") {
    permittedUpdates.mandal = mandal.trim();
  }

  const village = body.profile?.village ?? body.village;
  if (typeof village === "string") {
    permittedUpdates.village = village.trim();
  }

  const pincode = body.profile?.pin_code ?? body.profile?.pincode ?? body.pincode ?? body.pin_code;
  if (typeof pincode === "string") {
    permittedUpdates.pincode = pincode.trim();
  }

  const preferred_language = body.profile?.preferred_language ?? body.preferred_language;
  if (typeof preferred_language === "string" && preferred_language.trim()) {
    permittedUpdates.preferred_language = preferred_language.trim();
  }

  const citizen_category = body.profile?.social_category ?? body.profile?.citizen_category ?? body.citizen_category ?? body.social_category;
  if (typeof citizen_category === "string" && citizen_category.trim()) {
    permittedUpdates.citizen_category = citizen_category.trim();
  }

  const is_farmer = body.profile?.is_farmer ?? body.is_farmer;
  if (typeof is_farmer === "boolean") {
    permittedUpdates.is_farmer = is_farmer;
  }

  const is_student = body.profile?.is_student ?? body.is_student;
  if (typeof is_student === "boolean") {
    permittedUpdates.is_student = is_student;
  }

  const profile_photo_url = body.profile?.profile_photo_url ?? body.profile_photo_url;
  if (typeof profile_photo_url === "string") {
    permittedUpdates.profile_photo_url = profile_photo_url.trim();
  }

  const updated = await db.profiles.updateProfileDetails(userId, permittedUpdates);
  if (!updated) {
    return NextResponse.json({ success: false, error: "User profile not found in database." }, { status: 404 });
  }

  return NextResponse.json({ success: true, user: updated });
}

export async function handleApiPost(req: NextRequest, path: string[]) {
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");
  let body: any = {};
  try {
    body = await req.json();
  } catch {}

  // 1. Auth - OTP Endpoints
  if (endpoint === "auth/send-otp") {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
    const mobile = body.mobile || body.phone || body.phone_number;
    if (!mobile) {
      return NextResponse.json({ success: false, error: "Please enter a valid Indian mobile number." }, { status: 400 });
    }
    try {
      if (body.registrationData) {
        storePendingRegistration(mobile, body.registrationData);
      }
      const res = await sendOtp(mobile, clientIp);
      const responseData: any = {
        success: true,
        message: "OTP sent successfully",
        expiresIn: res.expiresIn,
        resendAfter: res.resendAfter
      };
      if (res.isDemoMode) {
        responseData.isDemoMode = true;
      }
      return NextResponse.json(responseData);
    } catch (err: any) {
      const isRateLimit = err.message?.includes("Too many") || err.message?.includes("wait");
      const isUnconfigured = err.message?.includes("not configured");
      return NextResponse.json(
        { success: false, error: err.message },
        { status: isRateLimit ? 429 : isUnconfigured ? 503 : 400 }
      );
    }
  }

  if (endpoint === "auth/resend-otp") {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
    const mobile = body.mobile || body.phone || body.phone_number;
    if (!mobile) {
      return NextResponse.json({ success: false, error: "Please enter a valid Indian mobile number." }, { status: 400 });
    }
    try {
      const res = await sendOtp(mobile, clientIp);
      const responseData: any = {
        success: true,
        message: "OTP sent successfully",
        expiresIn: res.expiresIn,
        resendAfter: res.resendAfter
      };
      if (res.isDemoMode) {
        responseData.isDemoMode = true;
      }
      return NextResponse.json(responseData);
    } catch (err: any) {
      const isRateLimit = err.message?.includes("Too many") || err.message?.includes("wait");
      const isUnconfigured = err.message?.includes("not configured");
      return NextResponse.json(
        { success: false, error: err.message },
        { status: isRateLimit ? 429 : isUnconfigured ? 503 : 400 }
      );
    }
  }

  if (endpoint === "admin/sms-test") {
    const { getSmsProvider } = await import("@/lib/server/sms-provider");
    const mobile = body.mobile || body.phone;
    if (!mobile) {
      return NextResponse.json({ success: false, error: "Please provide a mobile number for diagnostic test." }, { status: 400 });
    }
    const provider = getSmsProvider();
    const result = await provider.sendMessage(
      mobile,
      "BharatSetu AI gateway connectivity verification. Test transmission successful."
    );
    return NextResponse.json({
      success: result.success,
      provider: result.provider,
      messageId: result.messageId || "N/A",
      error: result.error,
      status: result.success ? "ACCEPTED" : "FAILED"
    });
  }

  if (endpoint === "auth/verify-otp") {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "Browser / Mobile Client";
    const mobile = body.mobile || body.phone || body.phone_number;
    const otp = body.otp;

    if (!mobile) {
      return NextResponse.json({ success: false, error: "Please enter a valid Indian mobile number." }, { status: 400 });
    }
    if (!otp) {
      return NextResponse.json({ success: false, error: "Please enter the 6-digit verification code." }, { status: 400 });
    }

    const result = await verifyOtp(mobile, otp, clientIp);
    if (!result.success) {
      const statusCode = result.errorCode === "RATE_LIMITED" ? 429 : 400;
      const deviceType = getDeviceType(userAgent);
      const normalizedMobile = normalizeIndianMobile(mobile) || mobile;

      await db.logins.recordLogin({
        mobile: normalizedMobile,
        login_method: "OTP_WHATSAPP",
        status: "FAILED",
        failure_reason: result.error || "OTP verification failed",
        ip_address: clientIp,
        user_agent: userAgent,
        device_type: deviceType,
        metadata: { errorCode: result.errorCode }
      }).catch((err) => console.warn("[Record Failed Login Error]:", err));

      return NextResponse.json(
        { success: false, error: result.error, code: result.errorCode },
        { status: statusCode }
      );
    }

    const normalized = normalizeIndianMobile(mobile) || mobile;
    const regData = body.registrationData;

    // Persist in repository layer
    let user = await db.profiles.getByMobile(normalized);
    if (!user) {
      user = await db.profiles.createOrUpdateProfile({
        mobile: normalized,
        full_name: regData?.full_name || "Citizen of Bharat",
        email: regData?.email,
        state: regData?.state || "Telangana",
        district: regData?.district || "Hyderabad",
        preferred_language: regData?.preferred_language || "en",
        citizen_category: regData?.citizen_category || "General Citizen",
        is_farmer: !!regData?.is_farmer,
        is_student: !!regData?.is_student
      });
    }

    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      mobile: user.phone_number,
      email: user.email,
      name: user.full_name
    });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const deviceType = getDeviceType(userAgent);

    // Record successful login, active session, and profile login timestamp
    await Promise.allSettled([
      db.logins.recordLogin({
        user_id: user.id,
        mobile: normalized,
        login_method: "OTP_WHATSAPP",
        status: "SUCCESS",
        ip_address: clientIp,
        user_agent: userAgent,
        device_type: deviceType,
        metadata: {
          role: user.role,
          district: user.profile?.district || "Hyderabad",
          state: user.profile?.state || "Telangana"
        }
      }),
      db.logins.createSession({
        user_id: user.id,
        session_token_hash: tokenHash,
        ip_address: clientIp,
        user_agent: userAgent,
        device_type: deviceType,
        expires_in_seconds: 86400
      }),
      db.logins.updateProfileLastLogin(user.id, clientIp)
    ]);

    const response = NextResponse.json({
      success: true,
      user,
      token,
      access_token: token,
      refresh_token: `ref-${Date.now()}`
    });

    response.cookies.set("bharatsetu_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400
    });

    return response;
  }

  if (endpoint === "auth/logout") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value;
    }
    if (token) {
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      await db.logins.revokeSession(tokenHash).catch(() => {});
    }
    const response = NextResponse.json({ success: true, message: "Logged out successfully" });
    response.cookies.delete("bharatsetu_token");
    return response;
  }

  if (endpoint === "auth/revoke-session") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value;
    }
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const sessionId = body.sessionId || body.id || body.tokenHash;
    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId parameter" }, { status: 400 });
    }

    const success = await db.logins.revokeSession(sessionId);
    return NextResponse.json({ success, message: success ? "Session revoked" : "Failed to revoke session" });
  }

  if (endpoint === "auth/revoke-all-sessions") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) {
      token = req.cookies.get("bharatsetu_token")?.value;
    }
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
    }

    const success = await db.logins.revokeAllUserSessions(payload.userId);
    return NextResponse.json({ success, message: "All sessions revoked" });
  }

  // 2. Auth - Direct Login (Strictly requires OTP authentication)
  if (endpoint === "auth/login" || endpoint === "auth/register") {
    return NextResponse.json(
      {
        success: false,
        error: "OTP verification is mandatory. Please request an OTP via /api/auth/send-otp and verify via /api/auth/verify-otp."
      },
      { status: 400 }
    );
  }

  // 3. Profile Update
  if (endpoint === "profile/update" || endpoint === "profile" || endpoint === "users/profile") {
    return handleProfileUpdate(req, body);
  }

  // 4. Healthcare Scheme Search (POST)
  if (endpoint === "health/schemes/search") {
    const searchResult = await db.health.searchSchemes({
      age_group: body.age_group,
      gender: body.gender,
      state: body.state,
      district: body.district,
      citizen_category: body.citizen_category,
      income_range: body.income_range,
      is_senior_citizen: body.is_senior_citizen,
      has_disability: body.has_disability
    });
    return NextResponse.json(searchResult);
  }

  // 5. Healthcare Grievance (POST)
  if (endpoint === "health/grievance") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ success: false, error: "Authentication required to file a healthcare grievance." }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: "Session expired or invalid. Please sign in again." }, { status: 401 });
    }

    if (!body.facility_name || !body.category || !body.description) {
      return NextResponse.json({ success: false, error: "Facility name, grievance category, and description are required." }, { status: 400 });
    }

    // 1. Register in health repository
    const grievance = await db.health.createGrievance({
      citizen_id: payload.userId,
      facility_name: body.facility_name,
      facility_id: body.facility_id,
      category: body.category,
      severity: body.severity || "MEDIUM",
      description: body.description,
      location_address: body.location_address || body.facility_name,
      latitude: body.latitude,
      longitude: body.longitude,
      photo_url: body.photo_url
    });

    // 2. Also register into main complaints table under DEPT_HEALTH so resolution officers see it
    try {
      await db.complaints.create({
        citizen_id: payload.userId,
        category: "Healthcare & Public Hospitals",
        subcategory: body.category,
        title: `[Healthcare: ${body.facility_name}] ${body.category}`,
        description: body.description,
        address: body.location_address || body.facility_name,
        latitude: body.latitude,
        longitude: body.longitude,
        priority: grievance.priority as any,
        priority_score: grievance.priority_score,
        sla_hours: grievance.sla_hours,
        attachments: body.photo_url ? [{ url: body.photo_url, file_type: "image/jpeg", file_size: 102400 }] : []
      });
    } catch (e) {
      console.warn("[Grievance Routing] Primary complaint bridge sync note:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Healthcare grievance registered successfully.",
      grievance
    });
  }

  // 6. Complaint Creation
  if (endpoint === "complaints") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ success: false, error: "Authentication required to file a grievance." }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: "Session expired or invalid." }, { status: 401 });
    }
    const citizenId = payload.userId;

    const newComp = await db.complaints.create({
      citizen_id: citizenId,
      category: body.category_id || body.category_name || "Roads & Public Infrastructure",
      subcategory: body.subcategory,
      title: body.title,
      description: body.description,
      state: body.state,
      district: body.district,
      address: body.location_address || body.address || "Reported Location",
      latitude: body.latitude,
      longitude: body.longitude,
      priority: body.priority,
      sla_hours: body.sla_hours,
      attachments: body.attachments
    });

    // Trigger notification for complaint registration
    try {
      const { NotificationService } = await import('@/lib/firebase/notification-service');
      await NotificationService.send({
        userId: citizenId,
        eventType: 'COMPLAINT_REGISTERED',
        channels: ['IN_APP', 'PUSH'],
        data: {
          complaintId: newComp.id,
          ticketNumber: newComp.ticket_number
        }
      });
    } catch (notifErr) {
      console.warn('[Notification] Failed to send complaint registration notification:', notifErr);
    }

    return NextResponse.json(newComp);
  }

  // 7. Complaint Comment
  if (endpoint.startsWith("complaints/") && endpoint.endsWith("/comments")) {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    if (!token) {
      return NextResponse.json({ success: false, error: "Authentication required to post a comment." }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: "Session expired or invalid." }, { status: 401 });
    }

    const complaintId = path[1];
    const comment = await db.complaints.addComment(
      complaintId,
      payload.userId,
      body.comment,
      body.is_internal
    );
    return NextResponse.json(comment);
  }

  // 6. Grounded AI Chat Assistant (RAG Engine)
  if (endpoint === "ai/chat") {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) token = req.cookies.get("bharatsetu_token")?.value || "";
    const payload = token ? verifySessionToken(token) : null;

    const response = await processAIChat({
      conversationId: body.conversation_id,
      userId: payload?.userId,
      message: body.message || "",
      language: body.language || "en",
      mode: body.mode || "general"
    });

    return NextResponse.json(response);
  }

  // 7. AI Analyze Complaint Priority & Category
  if (endpoint === "ai/analyze-complaint") {
    const text = `${body.title} ${body.description}`.toLowerCase();
    let cat = "Roads & Public Infrastructure";
    if (text.includes("water") || text.includes("drain") || text.includes("sewage")) cat = "Water Supply & Drainage";
    if (text.includes("electric") || text.includes("wire") || text.includes("power")) cat = "Electricity & Power";

    const calc = calculatePriorityScore({
      category: cat,
      severity: text.includes("danger") || text.includes("hazard") ? "HIGH" : "MEDIUM",
      isSafetyHazard: text.includes("wire") || text.includes("fire") || text.includes("open drain"),
      isVulnerableVicinity: text.includes("school") || text.includes("hospital")
    });

    return NextResponse.json({
      category_name: cat,
      department_code: cat.substring(0, 5).toUpperCase(),
      priority: calc.priority,
      sla_hours: calc.slaHours,
      priority_explanation: calc.reason,
      priority_factors: calc.factors
    });
  }

  if (endpoint === "ai/detect-duplicate") {
    return NextResponse.json({ is_possible_duplicate: false, duplicate_probability: 0.05, matches: [] });
  }

  // 8. Storage Upload (Attachments)
  if (endpoint === "storage/upload") {
    try {
      const supabase = createAdminClient();
      const filename = body.filename || `upload-${Date.now()}.jpg`;
      const base64Data = body.file_data;

      if (supabase && base64Data) {
        const buffer = Buffer.from(base64Data.replace(/^data:image\/\w+;base64,/, ""), "base64");
        const { data, error } = await supabase.storage
          .from("complaint-attachments")
          .upload(`public/${Date.now()}-${filename}`, buffer, {
            contentType: body.content_type || "image/jpeg",
            upsert: true
          });

        if (!error && data) {
          const { data: pubUrl } = supabase.storage.from("complaint-attachments").getPublicUrl(data.path);
          return NextResponse.json({ success: true, url: pubUrl.publicUrl });
        }
      }

      // Safe fallback data URL
      return NextResponse.json({
        success: true,
        url: base64Data || `https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800`
      });
    } catch (e: any) {
      return NextResponse.json({ success: false, error: e?.message }, { status: 500 });
    }
  }

  // 9. Admin Database Migration
  if (endpoint === "admin/migrate") {
    const result = await runDatabaseMigrations();
    return NextResponse.json(result, { status: result.success ? 200 : 500 });
  }

  // FCM Push Token Registration
  if (endpoint === 'notifications/register-device') {
    let token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (!token) token = req.cookies.get('bharatsetu_token')?.value || '';
    if (!token) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Session expired or invalid.' }, { status: 401 });
    }
    
    const fcmToken = body.token;
    if (!fcmToken || typeof fcmToken !== 'string' || fcmToken.length < 20 || fcmToken.length > 500) {
      return NextResponse.json({ success: false, error: 'Invalid FCM token.' }, { status: 400 });
    }
    
    try {
      const supabase = createAdminClient();
      if (supabase) {
        // Upsert: if token already exists for this user, just update last_used_at
        const { error } = await supabase.from('push_subscriptions').upsert({
          user_id: payload.userId,
          fcm_token: fcmToken,
          device_name: body.deviceName || null,
          platform: body.platform || null,
          browser: body.browser || null,
          is_active: true,
          updated_at: new Date().toISOString(),
          last_used_at: new Date().toISOString()
        }, { onConflict: 'user_id,fcm_token' });
        
        if (error) {
          console.warn('[FCM] Failed to store push subscription:', error.message);
        }
      }
      return NextResponse.json({ success: true, message: 'Device registered for push notifications.' });
    } catch (e: any) {
      console.error('[FCM] Device registration error:', e);
      return NextResponse.json({ success: false, error: 'Failed to register device.' }, { status: 500 });
    }
  }

  // Notification Preferences
  if (endpoint === 'notifications/preferences') {
    let token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (!token) token = req.cookies.get('bharatsetu_token')?.value || '';
    if (!token) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: 'Session expired or invalid.' }, { status: 401 });
    }
    
    try {
      const supabase = createAdminClient();
      if (supabase) {
        const { error } = await supabase.from('notification_preferences').upsert({
          user_id: payload.userId,
          push_enabled: body.push_enabled ?? true,
          email_enabled: body.email_enabled ?? true,
          sms_enabled: body.sms_enabled ?? false,
          complaint_updates: body.complaint_updates ?? true,
          application_updates: body.application_updates ?? true,
          healthcare_updates: body.healthcare_updates ?? true,
          service_alerts: body.service_alerts ?? true,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
        
        if (error) {
          console.warn('[Notifications] Failed to save preferences:', error.message);
        }
      }
      return NextResponse.json({ success: true, message: 'Notification preferences saved.' });
    } catch (e: any) {
      return NextResponse.json({ success: false, error: 'Failed to save preferences.' }, { status: 500 });
    }
  }

  // Admin: Send Test Notification (ADMIN only)
  if (endpoint === 'admin/test-notification') {
    let token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (!token) token = req.cookies.get('bharatsetu_token')?.value || '';
    if (!token) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    const payload = verifySessionToken(token);
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ success: false, error: 'Admin access required.' }, { status: 403 });
    }
    
    const targetUserId = body.userId || payload.userId;
    try {
      const { NotificationService } = await import('@/lib/firebase/notification-service');
      const results = await NotificationService.send({
        userId: targetUserId,
        eventType: 'IMPORTANT_SERVICE_ALERT',
        channels: ['IN_APP', 'PUSH'],
        data: {
          customTitle: body.title || 'Test Notification',
          customBody: body.message || 'This is a production notification test from BharatSetu AI.'
        }
      });
      return NextResponse.json({ success: true, results });
    } catch (e: any) {
      return NextResponse.json({ success: false, error: e?.message || 'Failed to send test notification.' }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true });
}

export async function handleApiPatch(req: NextRequest, path: string[]) {
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");
  let body: any = {};
  try {
    body = await req.json();
  } catch {}

  if (endpoint === "profile" || endpoint === "users/profile" || endpoint === "profile/update") {
    return handleProfileUpdate(req, body);
  }

  // Complaint status update
  if (endpoint.startsWith("complaints/") && endpoint.endsWith("/status")) {
    const complaintId = path[1];
    const updated = await db.complaints.updateStatus(
      complaintId,
      body.status,
      body.remarks || `Status transitioned to ${body.status}`,
      body.officer_id
    );

    // Trigger notification for complaint status change
    if (updated) {
      try {
        const { NotificationService } = await import('@/lib/firebase/notification-service');
        const eventMap: Record<string, string> = {
          'ASSIGNED': 'COMPLAINT_ASSIGNED',
          'IN_PROGRESS': 'COMPLAINT_IN_PROGRESS',
          'FIELD_VERIFICATION': 'COMPLAINT_IN_PROGRESS',
          'RESOLVED': 'COMPLAINT_RESOLVED',
          'CLOSED': 'COMPLAINT_CLOSED',
          'REJECTED': 'COMPLAINT_CLOSED',
        };
        const eventType = eventMap[body.status] || 'COMPLAINT_ACKNOWLEDGED';
        const complaint = await db.complaints.getByIdOrTicket(complaintId);
        if (complaint?.citizen_id) {
          await NotificationService.send({
            userId: complaint.citizen_id,
            eventType: eventType as any,
            channels: ['IN_APP', 'PUSH'],
            data: {
              complaintId: complaint.id,
              ticketNumber: complaint.ticket_number
            }
          });
        }
      } catch (notifErr) {
        console.warn('[Notification] Failed to send status change notification:', notifErr);
      }
    }

    return NextResponse.json(updated);
  }

  return NextResponse.json({ success: true, updated_at: new Date().toISOString() });
}

export async function handleApiPut(req: NextRequest, path: string[]) {
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");
  let body: any = {};
  try {
    body = await req.json();
  } catch {}

  if (endpoint === "profile" || endpoint === "users/profile" || endpoint === "profile/update") {
    return handleProfileUpdate(req, body);
  }

  return NextResponse.json({ success: true, updated_at: new Date().toISOString() });
}

export async function handleApiDelete(req: NextRequest, path: string[]) {
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  return NextResponse.json({ success: true, deleted_at: new Date().toISOString() });
}
