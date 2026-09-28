import { NextRequest, NextResponse } from "next/server";
import {
  DEMO_SCHEMES,
  DEMO_CATEGORIES,
  DEMO_COMPLAINTS,
  DEMO_NOTIFICATIONS,
  DEMO_IMPACT_METRICS
} from "@/lib/demo-data";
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

const BACKEND_URL = process.env.BACKEND_URL;

async function proxyToBackend(req: NextRequest, path: string[]) {
  if (!BACKEND_URL) return null;
  const pathStr = path.join("/");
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

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path || [];
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");

  // Health check
  if (endpoint === "health") {
    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      platform: "BharatSetu AI Production Serverless Engine",
      challenge: "PS-15: Viksit Bharat 2047 Open Innovation Challenge"
    });
  }

  // Auth / Me
  if (endpoint === "auth/me") {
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
    const user = getUserById(payload.userId) || {
      id: payload.userId,
      email: payload.email || "citizen@bharatsetu.in",
      full_name: payload.name || "Citizen of Bharat",
      phone_number: payload.mobile,
      role: payload.role || "CITIZEN",
      is_active: true,
      is_verified: true,
      created_at: new Date().toISOString()
    };
    return NextResponse.json(user);
  }

  // Schemes & Services
  if (endpoint === "schemes" || endpoint === "services") {
    return NextResponse.json(DEMO_SCHEMES);
  }
  if (endpoint === "services/categories/all" || endpoint === "complaints/categories/all") {
    return NextResponse.json(DEMO_CATEGORIES);
  }
  if (endpoint.startsWith("schemes/")) {
    const id = path[1];
    const item = DEMO_SCHEMES.find((s) => s.id === id);
    if (item) return NextResponse.json(item);
    return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
  }
  if (endpoint.startsWith("services/")) {
    const id = path[1];
    const item = DEMO_SCHEMES.find((s) => s.id === id);
    if (item) return NextResponse.json(item);
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // Complaints
  if (endpoint === "complaints") {
    const status = req.nextUrl.searchParams.get("status");
    const priority = req.nextUrl.searchParams.get("priority");
    const category = req.nextUrl.searchParams.get("category_id");
    const search = req.nextUrl.searchParams.get("search")?.toLowerCase();

    let list = [...DEMO_COMPLAINTS];
    if (status) list = list.filter((c) => c.status === status);
    if (priority) list = list.filter((c) => c.priority === priority);
    if (category) list = list.filter((c) => c.category_id === category);
    if (search) list = list.filter((c) => c.title.toLowerCase().includes(search) || c.ticket_number.toLowerCase().includes(search));

    return NextResponse.json(list);
  }
  if (endpoint.startsWith("complaints/")) {
    const id = path[1];
    const item = DEMO_COMPLAINTS.find((c) => c.id === id || c.ticket_number === id);
    if (item) return NextResponse.json(item);
    return NextResponse.json({ error: "Complaint not found" }, { status: 404 });
  }

  // Analytics
  if (endpoint === "analytics/impact") {
    return NextResponse.json(DEMO_IMPACT_METRICS);
  }
  if (endpoint === "analytics/citizen") {
    return NextResponse.json({
      total_complaints: DEMO_COMPLAINTS.length,
      status_distribution: { SUBMITTED: 1, IN_PROGRESS: 2, RESOLVED: 4 },
      saved_services_count: 4
    });
  }
  if (endpoint === "analytics/officer") {
    return NextResponse.json({
      assigned_count: 8,
      in_progress_count: 3,
      resolved_count: 14,
      overdue_count: 1,
      sla_compliance_rate: 96.2,
      average_resolution_hours: 28.5
    });
  }
  if (endpoint === "analytics/admin") {
    return NextResponse.json({
      total_users: 1420,
      total_complaints: 489,
      total_officers: 42,
      overall_resolution_rate: 94.6,
      department_stats: [
        { department: "Roads & Infrastructure", total: 180, resolved: 168 },
        { department: "Water Supply & Drainage", total: 140, resolved: 135 }
      ]
    });
  }

  // Notifications
  if (endpoint === "notifications") {
    return NextResponse.json(DEMO_NOTIFICATIONS);
  }

  return NextResponse.json({ message: "BharatSetu API route active" });
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path || [];
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  const endpoint = path.join("/");
  let body: any = {};
  try {
    body = await req.json();
  } catch {}

  // Auth - OTP Endpoints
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
      return NextResponse.json({
        success: true,
        message: "OTP sent successfully",
        expiresIn: res.expiresIn,
        resendAfter: res.resendAfter,
        isDemoMode: res.isDemoMode
      });
    } catch (err: any) {
      const isRateLimit = err.message?.includes("Too many") || err.message?.includes("wait");
      return NextResponse.json(
        { success: false, error: err.message },
        { status: isRateLimit ? 429 : 400 }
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
      return NextResponse.json({
        success: true,
        message: "OTP sent successfully",
        expiresIn: res.expiresIn,
        resendAfter: res.resendAfter,
        isDemoMode: res.isDemoMode
      });
    } catch (err: any) {
      const isRateLimit = err.message?.includes("Too many") || err.message?.includes("wait");
      return NextResponse.json(
        { success: false, error: err.message },
        { status: isRateLimit ? 429 : 400 }
      );
    }
  }

  if (endpoint === "auth/verify-otp") {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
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
      return NextResponse.json(
        { success: false, error: result.error, code: result.errorCode },
        { status: statusCode }
      );
    }

    const normalized = normalizeIndianMobile(mobile) || mobile;
    const user = createOrUpdateUserFromMobile(normalized, body.registrationData);
    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      mobile: user.phone_number,
      email: user.email,
      name: user.full_name
    });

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
    const response = NextResponse.json({ success: true, message: "Logged out successfully" });
    response.cookies.delete("bharatsetu_token");
    return response;
  }

  // Auth - Password Login Fallback
  if (endpoint === "auth/login") {
    const email = body.email || "citizen@demo.local";
    const role = email.includes("officer") ? "OFFICER" : email.includes("admin") ? "ADMIN" : "CITIZEN";
    const name = role === "OFFICER" ? "Rajesh Kumar (Nodal Officer)" : role === "ADMIN" ? "Vikram Sethi (Admin)" : "Aditya Rao (Citizen)";

    return NextResponse.json({
      access_token: "jwt-serverless-" + Date.now(),
      refresh_token: "jwt-refresh-" + Date.now(),
      token_type: "bearer",
      user: {
        id: "usr-" + role.toLowerCase(),
        email,
        full_name: name,
        role,
        is_active: true,
        is_verified: true,
        created_at: new Date().toISOString(),
        profile: {
          id: "prof-1",
          user_id: "usr-" + role.toLowerCase(),
          state: "Telangana",
          district: "Hyderabad",
          preferred_language: "en",
          is_farmer: role === "CITIZEN",
          is_student: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }
    });
  }

  if (endpoint === "auth/register") {
    const id = "usr-" + Math.random().toString(36).substring(2, 9);
    return NextResponse.json({
      access_token: "jwt-serverless-" + Date.now(),
      refresh_token: "jwt-refresh-" + Date.now(),
      token_type: "bearer",
      user: {
        id,
        email: body.email || "citizen@bharatsetu.in",
        full_name: body.full_name || "New Citizen",
        role: "CITIZEN",
        is_active: true,
        is_verified: true,
        created_at: new Date().toISOString(),
        profile: {
          id: "prof-" + id,
          user_id: id,
          state: body.state || "Telangana",
          district: body.district || "Hyderabad",
          preferred_language: body.preferred_language || "en",
          is_farmer: !!body.is_farmer,
          is_student: !!body.is_student,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }
    });
  }

  // Complaint creation
  if (endpoint === "complaints") {
    const ticketNumber = `BS-${Math.floor(100000 + Math.random() * 900000)}`;
    const matchedCategory = DEMO_CATEGORIES.find((c) => c.id === body.category_id || c.name === body.category_id);
    const categoryName = matchedCategory ? matchedCategory.name : body.category_id || "Roads & Public Infrastructure";

    const calc = calculatePriorityScore({
      category: categoryName,
      severity: body.severity_hint || "MEDIUM",
      isSafetyHazard: !!body.public_infrastructure_impact,
      isVulnerableVicinity: !!body.vulnerability_flag,
      affectedScale: body.affected_people_hint || "LOCALITY"
    });

    const newComp = {
      id: `cmp-${Date.now().toString(36)}`,
      ticket_number: ticketNumber,
      title: body.title,
      description: body.description,
      category_id: body.category_id || "cat-roads",
      category_name: categoryName,
      subcategory: body.subcategory || "General Redressal",
      state: body.state || "Telangana",
      district: body.district || "Hyderabad",
      location_address: body.location_address || "Provided Address",
      latitude: body.latitude,
      longitude: body.longitude,
      priority: calc.priority,
      priority_score: calc.score,
      status: "SUBMITTED",
      sla_hours: calc.slaHours,
      created_at: new Date().toISOString(),
      assigned_department_name: categoryName,
      timeline: [
        {
          status: "SUBMITTED",
          timestamp: new Date().toISOString(),
          remarks: `Grievance registered. Priority evaluated as ${calc.priority} (SLA: ${calc.slaHours}h).`
        }
      ]
    };
    return NextResponse.json(newComp);
  }

  // AI Chat
  if (endpoint === "ai/chat") {
    const msg = (body.message || "").toLowerCase();
    const lang = body.language || "en";

    let messageText = "Namaste! Welcome to BharatSetu AI Citizen Assistant. How can I assist you with government schemes or civic grievances today?";
    let intent = "GENERAL_SERVICE_DISCOVERY";
    let cat = "Public Services";

    if (msg.includes("farm") || msg.includes("crop") || msg.includes("రైతు") || msg.includes("పంట") || msg.includes("किसान")) {
      intent = "AGRICULTURE_SUPPORT";
      cat = "Agriculture";
      messageText =
        lang === "te"
          ? "నమస్కారం! భారతసేతు AI వ్యవసాయ సహాయక విభాగానికి స్వాగతం. పంట నష్టపోయిన రైతులకు PMFBY కింద పూర్తి పరిహారం లభిస్తుంది. అర్హులైన రైతులకు PM-KISAN ద్వారా ఏటా ₹6,000 పెట్టుబడి సహాయం అందుబాటులో ఉంది."
          : lang === "hi"
          ? "नमस्ते! भारतसेतु AI कृषि सहायता सेवा में आपका स्वागत है। फसल क्षति के लिए प्रधानमंत्री फसल बीमा योजना (PMFBY) के तहत क्षतिपूर्ति का दावा किया जा सकता है।"
          : "Namaste! Welcome to BharatSetu AI. Farmers can file claims under PMFBY for crop loss compensation. Landholding farmers also receive ₹6,000 annually under PM-KISAN.";
    }

    return NextResponse.json({
      conversation_id: "serverless-chat-" + Date.now(),
      message: messageText,
      intent,
      category: cat,
      recommended_actions: [
        { label: "Explore Schemes", action_type: "NAVIGATE_SERVICE", payload: { path: "/services" } },
        { label: "Report Civic Problem", action_type: "CREATE_COMPLAINT", payload: { path: "/complaints/new" } }
      ],
      service_recommendations: [
        {
          service_id: "sch-nsp",
          name: "National Welfare Schemes",
          category: cat,
          reason: "Relevant to your public query.",
          confidence: 0.95,
          official_url: "https://india.gov.in"
        }
      ],
      sources: ["National Portal of India (india.gov.in)"],
      disclaimer: "BharatSetu AI provides informational assistance. Verify official eligibility on designated government portals."
    });
  }

  // AI Analyze complaint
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

  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path || [];
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  return NextResponse.json({ success: true, updated_at: new Date().toISOString() });
}

export async function PUT(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path || [];
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  return NextResponse.json({ success: true, updated_at: new Date().toISOString() });
}

export async function DELETE(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path || [];
  const proxied = await proxyToBackend(req, path);
  if (proxied) return proxied;

  return NextResponse.json({ success: true, deleted_at: new Date().toISOString() });
}

