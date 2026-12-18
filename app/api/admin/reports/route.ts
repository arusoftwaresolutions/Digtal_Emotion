import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { data, error } = await supabaseAdmin()
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({ reports: data || [] });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}
export async function PATCH(req: NextRequest) {
  try {
    const u = await requireAdmin(req);
    const { id, status } = await req.json();
    if (!id || !["reviewed", "dismissed"].includes(status))
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    const { error } = await supabaseAdmin()
      .from("reports")
      .update({
        status,
        reviewed_by: u.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Update failed.");
  }
}
