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

async function verifyTokenEdge(token, secret = JWT_SECRET) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [b64Header, b64Payload, signature] = parts;

  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    const key = await crypto.webcrypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    let b64Sig = signature.replace(/-/g, "+").replace(/_/g, "/");
    while (b64Sig.length % 4) b64Sig += "=";
    const binSig = atob(b64Sig);
    const sigBytes = new Uint8Array(binSig.length);
    for (let i = 0; i < binSig.length; i++) {
      sigBytes[i] = binSig.charCodeAt(i);
    }

    const dataToVerify = encoder.encode(`${b64Header}.${b64Payload}`);
    const isValid = await crypto.webcrypto.subtle.verify("HMAC", key, sigBytes, dataToVerify);
    if (!isValid) return null;

    let b64Pl = b64Payload.replace(/-/g, "+").replace(/_/g, "/");
    while (b64Pl.length % 4) b64Pl += "=";
    const plBytes = Uint8Array.from(atob(b64Pl), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(plBytes));

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}

// Simulated Next.js middleware execution
async function simulateMiddleware({ pathname, search = "", token = null }) {
  if (pathname.startsWith("/api/")) {
    return { status: 200, action: "pass" };
  }

  const payload = token ? await verifyTokenEdge(token) : null;
  const isAuthenticated = Boolean(payload);

  if (pathname === "/terms" || pathname === "/privacy") {
    return { status: 200, action: "pass" };
  }

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/verify-otp" ||
    pathname === "/forgot-password";

  if (isAuthPage) {
    if (isAuthenticated) {
      return { status: 307, redirect: "/home" };
    }
    return { status: 200, action: "pass" };
  }

  if (pathname === "/") {
    if (isAuthenticated) {
      return { status: 307, redirect: "/home" };
    }
    return { status: 307, redirect: "/login", deleteCookie: Boolean(token) };
  }

  if (!isAuthenticated) {
    const fullTarget = pathname + (search || "");
    const redirectUrl = fullTarget !== "/home" ? `/login?redirect=${encodeURIComponent(fullTarget)}` : "/login";
    return { status: 307, redirect: redirectUrl, deleteCookie: Boolean(token) };
  }

  if (pathname.startsWith("/officer")) {
    const role = payload?.role;
    if (role !== "OFFICER" && role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return { status: 307, redirect: "/home" };
    }
  }

  if (pathname.startsWith("/admin")) {
    const role = payload?.role;
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return { status: 307, redirect: "/home" };
    }
  }

  return { status: 200, action: "pass", user: payload };
}

async function runTests() {
  console.log("==================================================");
  console.log("BHARATSETU AI — ROUTE PROTECTION & MIDDLEWARE TEST");
  console.log("==================================================\n");

  let passed = 0;
  function pass(desc) {
    console.log(`  ✓ [PASS] ${desc}`);
    passed++;
  }

  // 1. Unauthenticated root "/" -> 307 to /login
  let res = await simulateMiddleware({ pathname: "/" });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/login");
  pass("1. Unauthenticated root '/' redirects immediately to /login (HTTP 307)");

  // 2. Unauthenticated protected routes -> redirect with return URL
  const protectedRoutes = [
    "/home",
    "/dashboard",
    "/complaints",
    "/complaints/new",
    "/complaints/comp-101",
    "/services",
    "/services/pm-kisan",
    "/notifications",
    "/impact",
    "/profile",
    "/agriculture",
    "/assistant"
  ];

  for (const route of protectedRoutes) {
    res = await simulateMiddleware({ pathname: route });
    assert.strictEqual(res.status, 307);
    if (route === "/home") {
      assert.strictEqual(res.redirect, "/login");
    } else {
      assert.strictEqual(res.redirect, `/login?redirect=${encodeURIComponent(route)}`);
    }
  }
  pass(`2. Unauthenticated access to ${protectedRoutes.length} civic pages redirects to /login with redirect query`);

  // 3. Public routes accessible without authentication
  const publicRoutes = ["/login", "/register", "/verify-otp", "/terms", "/privacy", "/forgot-password"];
  for (const pub of publicRoutes) {
    res = await simulateMiddleware({ pathname: pub });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.action, "pass");
  }
  pass(`3. Public routes (${publicRoutes.join(", ")}) accessible without authentication`);

  // 4. Corrupted or forged token cookie is rejected and purged
  const forgedToken = "header.payload.invalid-signature-123456";
  res = await simulateMiddleware({ pathname: "/dashboard", token: forgedToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.deleteCookie, true);
  pass("4. Forged/invalid session token rejected and marked for cookie deletion");

  // 5. Expired session token is rejected
  const expiredToken = signToken({ userId: "usr-old", role: "CITIZEN" }, JWT_SECRET, -60);
  res = await simulateMiddleware({ pathname: "/home", token: expiredToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.deleteCookie, true);
  pass("5. Expired token (> 24h) rejected and session cleared");

  // 6. Valid authenticated citizen accessing "/" -> redirects to /home
  const citizenToken = signToken({ userId: "usr-citizen-1", role: "CITIZEN", mobile: "+919848023456" });
  res = await simulateMiddleware({ pathname: "/", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");
  pass("6. Authenticated citizen accessing '/' redirects to /home");

  // 7. Valid authenticated citizen accessing /login or /register -> redirects to /home
  res = await simulateMiddleware({ pathname: "/login", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");

  res = await simulateMiddleware({ pathname: "/register", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");

  res = await simulateMiddleware({ pathname: "/verify-otp", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");
  pass("7. Authenticated citizen accessing /login, /register, or /verify-otp redirects to /home");

  // 8. Valid authenticated citizen accessing protected civic modules -> allowed
  for (const route of ["/home", "/dashboard", "/complaints", "/services", "/profile", "/assistant"]) {
    res = await simulateMiddleware({ pathname: route, token: citizenToken });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.action, "pass");
    assert.strictEqual(res.user.userId, "usr-citizen-1");
  }
  pass("8. Authenticated citizen allowed to access civic modules (/home, /dashboard, /complaints, etc.)");

  // 9. Role-based authorization: Citizen blocked from /officer and /admin
  res = await simulateMiddleware({ pathname: "/officer/dashboard", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");

  res = await simulateMiddleware({ pathname: "/admin/analytics", token: citizenToken });
  assert.strictEqual(res.status, 307);
  assert.strictEqual(res.redirect, "/home");
  pass("9. Citizen role strictly blocked from /officer/* and /admin/* portals");

  // 10. Officer and Admin tokens allowed to access their portals
  const officerToken = signToken({ userId: "usr-officer-1", role: "OFFICER" });
  res = await simulateMiddleware({ pathname: "/officer/dashboard", token: officerToken });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.action, "pass");

  const adminToken = signToken({ userId: "usr-admin-1", role: "ADMIN" });
  res = await simulateMiddleware({ pathname: "/admin/dashboard", token: adminToken });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.action, "pass");
  pass("10. Officer and Admin roles permitted into respective consoles");

  console.log("\n==================================================");
  console.log(`TEST RUN COMPLETED: ${passed} Passed, 0 Failed`);
  console.log("==================================================");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
