import { NextRequest } from "next/server";
import {
  handleApiGet,
  handleApiPost,
  handleApiPatch,
  handleApiPut,
  handleApiDelete
} from "@/lib/server/api-handlers";

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  return handleApiGet(req, params.path || []);
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  return handleApiPost(req, params.path || []);
}

export async function PATCH(req: NextRequest, { params }: { params: { path: string[] } }) {
  return handleApiPatch(req, params.path || []);
}

export async function PUT(req: NextRequest, { params }: { params: { path: string[] } }) {
  return handleApiPut(req, params.path || []);
}

export async function DELETE(req: NextRequest, { params }: { params: { path: string[] } }) {
  return handleApiDelete(req, params.path || []);
}
