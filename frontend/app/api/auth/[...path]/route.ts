import { NextRequest } from "next/server";
import { handleApiGet, handleApiPost } from "@/lib/server/api-handlers";

/**
 * BharatSetu AI - Canonical Authentication Route Handler
 * 
 * Supports /api/auth/* routes:
 *  - POST /api/auth/send-otp
 *  - POST /api/auth/verify-otp
 *  - POST /api/auth/resend-otp
 *  - GET  /api/auth/me
 *  - GET  /api/auth/sms-status
 *  - POST /api/auth/login
 *  - POST /api/auth/logout
 */

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = ["auth", ...(params.path || [])];
  return handleApiGet(req, path);
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = ["auth", ...(params.path || [])];
  return handleApiPost(req, path);
}
