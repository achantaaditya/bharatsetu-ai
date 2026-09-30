import { NextRequest } from "next/server";
import {
  handleApiGet,
  handleApiPost,
  handleApiPatch,
  handleApiPut
} from "@/lib/server/api-handlers";

/**
 * BharatSetu AI - Canonical Users Profile Route Handler
 * 
 * Supports /api/users/profile routes:
 *  - GET: Retrieve authenticated user's database profile
 *  - PUT: Update permitted profile fields
 *  - PATCH: Update permitted profile fields
 *  - POST: Update permitted profile fields
 */

export async function GET(req: NextRequest) {
  return handleApiGet(req, ["users", "profile"]);
}

export async function POST(req: NextRequest) {
  return handleApiPost(req, ["users", "profile"]);
}

export async function PUT(req: NextRequest) {
  return handleApiPut(req, ["users", "profile"]);
}

export async function PATCH(req: NextRequest) {
  return handleApiPatch(req, ["users", "profile"]);
}
