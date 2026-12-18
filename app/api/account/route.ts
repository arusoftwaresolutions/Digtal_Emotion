import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { activePlan } from "@/lib/experience-policy";
export async function GET(req: NextRequest) {
  try {
    const u = await requireUser(req);
    return NextResponse.json({
      email: u.email,
      displayName:
        u.profile?.display_name || u.user.user_metadata?.display_name || "",
      plan: activePlan(u.profile),
      premiumUntil: u.profile?.premium_until || null,
      emailVerified: !!u.user.email_confirmed_at,
      premiumStartedAt: u.profile?.premium_started_at || null,
    });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}
export async function DELETE(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const db = supabaseAdmin();
    const { data: files } = await db.storage
      .from("experience-media")
      .list(u.id, { limit: 1000 });
    const paths = (files || [])
      .filter((x) => x.name)
      .map((x) => `${u.id}/${x.name}`);
    if (paths.length) await db.storage.from("experience-media").remove(paths);
    const { error } = await db.auth.admin.deleteUser(u.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Account deletion failed.");
  }
}
