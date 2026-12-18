import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { data, error } = await supabaseAdmin()
      .from("experiences")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      experiences: (data || []).map((x) => ({
        ...x,
        ownerId: x.owner_id,
        createdAt: x.created_at,
        expiresAt: x.expires_at,
      })),
    });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}
export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { id, action } = await req.json();
    const status =
      action === "hide"
        ? "moderated"
        : action === "restore"
          ? "published"
          : null;
    if (!id || !status)
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    const { error } = await supabaseAdmin()
      .from("experiences")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Moderation failed.");
  }
}
