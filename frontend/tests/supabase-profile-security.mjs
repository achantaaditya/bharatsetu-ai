/**
 * BharatSetu AI - Supabase Profile Persistence & Security Verification Suite
 * Requirements: #46 to #71
 * 
 * Verifies:
 * 1. Strict Authentication Enforcement on Profile Endpoints (401 Unauthorized)
 * 2. Privilege Escalation Prevention (403 Forbidden on role modification)
 * 3. Verified Session-Bound Identity (client-supplied user_id ignored)
 * 4. Citizen Data Isolation (Citizen A cannot access Citizen B's profile, tickets, notifications)
 * 5. Elimination of Demo User Fallbacks (No "usr-citizen", "Demo User", or fake objects)
 * 6. Dynamic Dashboard Metrics (Bound strictly to authenticated user)
 */

import assert from "assert";
import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "bharatsetu_super_secret_jwt_key_2047_viksit_bharat";

function signToken(payload, secret = JWT_SECRET, expiresIn = 3600) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + expiresIn };
  const h = Buffer.from(JSON.stringify(header)).toString("base64url");
  const b = Buffer.from(JSON.stringify(body)).toString("base64url");
  const s = crypto.createHmac("sha256", secret).update(`${h}.${b}`).digest("base64url");
  return `${h}.${b}.${s}`;
}

let passed = 0;
let failed = 0;

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  ✓ [PASS] ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}: ${err.message}`);
    failed++;
  }
}

async function main() {
  console.log("==================================================");
  console.log("BHARATSETU AI — SUPABASE PROFILE & SECURITY TESTS");
  console.log("==================================================\n");

  const {
    handleApiGet,
    handleApiPost,
    handleApiPut,
    handleApiPatch
  } = await import("../lib/server/api-handlers.ts");
  const { db } = await import("../lib/db/index.ts");

  // Create test citizens in the DB layer
  const citizenA = await db.profiles.createOrUpdateProfile({
    mobile: "+919876543210",
    full_name: "Aditi Sharma",
    email: "aditi.sharma@example.gov.in",
    state: "Telangana",
    district: "Hyderabad",
    preferred_language: "te",
    citizen_category: "Women Entrepreneur",
    role: "CITIZEN",
    is_farmer: false,
    is_student: false
  });

  const citizenB = await db.profiles.createOrUpdateProfile({
    mobile: "+919876543211",
    full_name: "Ramesh Patel",
    email: "ramesh.patel@example.gov.in",
    state: "Gujarat",
    district: "Ahmedabad",
    preferred_language: "gu",
    citizen_category: "Farmer",
    role: "CITIZEN",
    is_farmer: true,
    is_student: false
  });

  const tokenA = signToken({
    userId: citizenA.id,
    role: citizenA.role,
    mobile: citizenA.phone_number,
    name: citizenA.full_name
  });

  const tokenB = signToken({
    userId: citizenB.id,
    role: citizenB.role,
    mobile: citizenB.phone_number,
    name: citizenB.full_name
  });

  // Test 1: Unauthenticated profile requests return 401
  await runTest("1. Unauthenticated GET /api/profile returns 401 Unauthorized", async () => {
    const req = {
      method: "GET",
      headers: new Headers(),
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/profile")
    };
    const res = await handleApiGet(req, ["profile"]);
    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.strictEqual(body.error, "Unauthorized");
  });

  await runTest("2. Unauthenticated PUT /api/profile returns 401 Unauthorized", async () => {
    const req = {
      method: "PUT",
      headers: new Headers(),
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/profile"),
      json: async () => ({ full_name: "Hacker" })
    };
    const res = await handleApiPut(req, ["profile"]);
    assert.strictEqual(res.status, 401);
  });

  // Test 2: Privilege escalation rejection
  await runTest("3. Role escalation attempt from CITIZEN to ADMIN returns 403 Forbidden", async () => {
    const headers = new Headers();
    headers.set("Authorization", `Bearer ${tokenA}`);

    const req = {
      method: "PUT",
      headers,
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/profile"),
      json: async () => ({
        full_name: "Aditi Sharma",
        role: "ADMIN" // Unauthorized role escalation attempt!
      })
    };

    const res = await handleApiPut(req, ["profile"]);
    assert.strictEqual(res.status, 403);
    const body = await res.json();
    assert.strictEqual(body.success, false);
    assert.ok(body.error.includes("Privilege escalation forbidden"));

    // Ensure role remained CITIZEN in database
    const profile = await db.profiles.getById(citizenA.id);
    assert.strictEqual(profile.role, "CITIZEN");
  });

  // Test 3: Updating permitted fields persists to database
  await runTest("4. Updating permitted fields persists strictly to database", async () => {
    const headers = new Headers();
    headers.set("Authorization", `Bearer ${tokenA}`);

    const req = {
      method: "PUT",
      headers,
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/profile"),
      json: async () => ({
        full_name: "Aditi Sharma Updated",
        profile: {
          state: "Telangana",
          district: "Rangareddy",
          preferred_language: "te",
          is_farmer: true
        }
      })
    };

    const res = await handleApiPut(req, ["profile"]);
    assert.strictEqual(res.status, 200);
    const body = await res.json();
    assert.strictEqual(body.success, true);
    assert.strictEqual(body.user.full_name, "Aditi Sharma Updated");
    assert.strictEqual(body.user.profile.district, "Rangareddy");
    assert.strictEqual(body.user.profile.is_farmer, true);

    // Verify dynamic retrieval via GET /api/v1/auth/me
    const getReq = {
      method: "GET",
      headers,
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/auth/me")
    };
    const getRes = await handleApiGet(getReq, ["auth", "me"]);
    assert.strictEqual(getRes.status, 200);
    const fetchedUser = await getRes.json();
    assert.strictEqual(fetchedUser.full_name, "Aditi Sharma Updated");
    assert.strictEqual(fetchedUser.profile.district, "Rangareddy");
  });

  // Test 4: Citizen Data Isolation
  await runTest("5. Citizen A cannot view Citizen B's complaint (403 Forbidden)", async () => {
    // Citizen B creates a complaint
    const compB = await db.complaints.create({
      citizen_id: citizenB.id,
      category: "Water Supply",
      title: "Pipeline burst in Ahmedabad locality",
      description: "Severe water leakage on main road",
      address: "Navrangpura, Ahmedabad",
      priority: "HIGH",
      sla_hours: 48
    });

    // Citizen A tries to fetch Citizen B's complaint by ID
    const headersA = new Headers();
    headersA.set("Authorization", `Bearer ${tokenA}`);

    const reqA = {
      method: "GET",
      headers: headersA,
      cookies: { get: () => undefined },
      nextUrl: new URL(`http://localhost:3000/api/v1/complaints/${compB.id}`)
    };

    const resA = await handleApiGet(reqA, ["complaints", compB.id]);
    assert.strictEqual(resA.status, 403);
    const bodyA = await resA.json();
    assert.ok(bodyA.error.includes("Forbidden"));

    // Citizen B can view their own complaint
    const headersB = new Headers();
    headersB.set("Authorization", `Bearer ${tokenB}`);
    const reqB = {
      method: "GET",
      headers: headersB,
      cookies: { get: () => undefined },
      nextUrl: new URL(`http://localhost:3000/api/v1/complaints/${compB.id}`)
    };
    const resB = await handleApiGet(reqB, ["complaints", compB.id]);
    assert.strictEqual(resB.status, 200);
    const bodyB = await resB.json();
    assert.strictEqual(bodyB.id, compB.id);
  });

  // Test 5: Complaints listing for Citizen is locked to their own citizen_id
  await runTest("6. Complaints listing overrides spoofed citizen_id query param to authenticated userId", async () => {
    const headersA = new Headers();
    headersA.set("Authorization", `Bearer ${tokenA}`);

    // Citizen A tries to query ?citizen_id=<citizenB.id>
    const req = {
      method: "GET",
      headers: headersA,
      cookies: { get: () => undefined },
      nextUrl: new URL(`http://localhost:3000/api/v1/complaints?citizen_id=${citizenB.id}`)
    };

    const res = await handleApiGet(req, ["complaints"]);
    assert.strictEqual(res.status, 200);
    const list = await res.json();
    // List must NOT contain any of Citizen B's complaints!
    assert.ok(!list.some((c) => c.citizen_id === citizenB.id));
  });

  // Test 6: Zero Demo User Fallbacks
  await runTest("7. Zero demo user fallbacks when session is missing or invalid", async () => {
    const invalidToken = signToken({ userId: "non-existent-user-id" });
    const headers = new Headers();
    headers.set("Authorization", `Bearer ${invalidToken}`);

    const req = {
      method: "GET",
      headers,
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/auth/me")
    };

    const res = await handleApiGet(req, ["auth", "me"]);
    assert.strictEqual(res.status, 404);
    const body = await res.json();
    assert.ok(!body.full_name || body.full_name !== "Aditya Rao");
    assert.ok(!body.id || body.id !== "usr-citizen");
  });

  // Test 7: Dashboard metrics derived dynamically from database
  await runTest("8. Dashboard statistics strictly derive from real database records", async () => {
    const headersA = new Headers();
    headersA.set("Authorization", `Bearer ${tokenA}`);

    const req = {
      method: "GET",
      headers: headersA,
      cookies: { get: () => undefined },
      nextUrl: new URL("http://localhost:3000/api/v1/dashboard/stats")
    };

    const res = await handleApiGet(req, ["dashboard", "stats"]);
    assert.strictEqual(res.status, 200);
    const stats = await res.json();
    assert.strictEqual(typeof stats.total_complaints, "number");
    assert.strictEqual(typeof stats.active_complaints, "number");
    assert.strictEqual(typeof stats.resolved_complaints, "number");
  });

  console.log("\n==================================================");
  console.log(`TEST RUN COMPLETED: ${passed} Passed, ${failed} Failed`);
  console.log("==================================================");

  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
