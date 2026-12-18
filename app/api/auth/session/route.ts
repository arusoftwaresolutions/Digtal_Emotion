import { NextRequest, NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/supabase/server";
export async function POST(req: NextRequest) {
  try {
    const u = await requireUser(req);
    return NextResponse.json({
      ok: true,
      user: { id: u.id, email: u.email, profile: u.profile },
    });
  } catch (e) {
    return jsonError(e, "Invalid session");
  }
}
