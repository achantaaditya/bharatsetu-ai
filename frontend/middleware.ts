import { NextRequest, NextResponse } from "next/server";

// Public paths that do not require an active citizen session
const PUBLIC_PATHS = new Set([
  "/login",
  "/register",
  "/verify-otp",
  "/terms",
  "/privacy",
  "/forgot-password"
]);

// Secret used to sign and verify BharatSetu session JWTs
const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.SUPABASE_JWT_SECRET ||
  "bharatsetu_super_secret_jwt_key_2047_viksit_bharat";

/**
 * Verifies HS256 JWT using Web Crypto API (SubtleCrypto) compatible with Next.js Edge Runtime.
 */
async function verifySessionTokenEdge(token: string): Promise<any | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [b64Header, b64Payload, signature] = parts;

  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(JWT_SECRET);
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    // Decode base64url signature to Uint8Array
    let b64Sig = signature.replace(/-/g, "+").replace(/_/g, "/");
    while (b64Sig.length % 4) b64Sig += "=";
    const binSig = atob(b64Sig);
    const sigBytes = new Uint8Array(binSig.length);
    for (let i = 0; i < binSig.length; i++) {
      sigBytes[i] = binSig.charCodeAt(i);
    }

    const dataToVerify = encoder.encode(`${b64Header}.${b64Payload}`);
    const isValid = await crypto.subtle.verify("HMAC", key, sigBytes, dataToVerify);
    if (!isValid) return null;

    // Decode base64url payload
    let b64Pl = b64Payload.replace(/-/g, "+").replace(/_/g, "/");
    while (b64Pl.length % 4) b64Pl += "=";
    const plBytes = Uint8Array.from(atob(b64Pl), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(plBytes));

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Attaches anti-caching security headers to prevent browser back-button leaks.
 */
function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1. Pass through API routes to let backend handlers manage responses
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // 2. Extract session token from cookie or authorization header
  const tokenCookie = req.cookies.get("bharatsetu_token")?.value;
  const authHeader = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = tokenCookie || authHeader;

  // 3. Cryptographically verify the session token
  const payload = token ? await verifySessionTokenEdge(token) : null;
  const isAuthenticated = Boolean(payload);

  // 4. Public legal routes: always accessible without auth
  if (pathname === "/terms" || pathname === "/privacy") {
    return NextResponse.next();
  }

  // 5. Public authentication pages (/login, /register, /verify-otp, /forgot-password)
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/verify-otp" ||
    pathname === "/forgot-password";

  if (isAuthPage) {
    if (isAuthenticated) {
      // Already authenticated citizen trying to access login/register -> redirect to Home
      const redirectUrl = new URL("/home", req.url);
      return applySecurityHeaders(NextResponse.redirect(redirectUrl));
    }
    // Unauthenticated user -> allow access to auth page
    return NextResponse.next();
  }

  // 6. Root path "/"
  if (pathname === "/") {
    if (isAuthenticated) {
      const redirectUrl = new URL("/home", req.url);
      return applySecurityHeaders(NextResponse.redirect(redirectUrl));
    } else {
      const redirectUrl = new URL("/login", req.url);
      const res = NextResponse.redirect(redirectUrl);
      if (token && !isAuthenticated) {
        res.cookies.delete("bharatsetu_token");
      }
      return applySecurityHeaders(res);
    }
  }

  // 7. Protected routes (/home, /dashboard, /complaints, /services, /profile, /assistant, /agriculture, etc.)
  if (!isAuthenticated) {
    const redirectUrl = new URL("/login", req.url);
    const fullTarget = pathname + (search || "");
    if (fullTarget !== "/home") {
      redirectUrl.searchParams.set("redirect", fullTarget);
    }
    const res = NextResponse.redirect(redirectUrl);
    if (token) {
      // Clear corrupt/expired cookie
      res.cookies.delete("bharatsetu_token");
    }
    return applySecurityHeaders(res);
  }

  // 8. Role-based authorization guard for Officer & Admin portals
  if (pathname.startsWith("/officer")) {
    const role = payload?.role;
    if (role !== "OFFICER" && role !== "ADMIN" && role !== "SUPER_ADMIN") {
      const redirectUrl = new URL("/home", req.url);
      return applySecurityHeaders(NextResponse.redirect(redirectUrl));
    }
  }

  if (pathname.startsWith("/admin")) {
    const role = payload?.role;
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      const redirectUrl = new URL("/home", req.url);
      return applySecurityHeaders(NextResponse.redirect(redirectUrl));
    }
  }

  // 9. Authenticated request to protected route -> proceed with anti-cache headers
  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static assets)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images, icons, fonts directories
     * - static manifest/robots files
     */
    "/((?!_next/static|_next/image|favicon.ico|images/|icons/|fonts/|manifest.json|robots.txt).*)"
  ]
};
