import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { data, error } = await supabaseAdmin()
      .from("profiles")
      .select("id,email,display_name,disabled,plan,premium_until,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      users: (data || []).map((x) => ({
        uid: x.id,
        email: x.email,
        displayName: x.display_name,
        disabled: x.disabled,
        plan: x.plan,
        premiumUntil: x.premium_until,
        createdAt: x.created_at,
      })),
    });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}
export async function PATCH(req: NextRequest) {
  try {
    const u = await requireAdmin(req);
    const { uid, disabled } = await req.json();
    if (!uid || typeof disabled !== "boolean")
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    if (uid === u.id && disabled)
      return NextResponse.json(
        { error: "You cannot disable your own admin account." },
        { status: 400 },
      );
    const { error } = await supabaseAdmin()
      .from("profiles")
      .update({ disabled })
      .eq("id", uid);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "User update failed.");
  }
}
