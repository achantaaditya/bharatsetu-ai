import { NextRequest } from "next/server";
import { handleApiGet, handleApiPost } from "@/lib/server/api-handlers";

/**
 * BharatSetu AI - Healthcare Module Canonical Route Handler
 * 
 * Supports:
 *  - GET  /api/health/facilities
 *  - GET  /api/health/facilities/:id
 *  - GET  /api/health/janaushadhi
 *  - GET  /api/health/schemes
 *  - POST /api/health/schemes/search
 *  - POST /api/health/grievance
 *  - GET  /api/health/services
 *  - GET  /api/health/abha/info
 */

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = ["health", ...(params.path || [])];
  return handleApiGet(req, path);
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = ["health", ...(params.path || [])];
  return handleApiPost(req, path);
}
