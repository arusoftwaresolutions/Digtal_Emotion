import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { data, error } = await supabaseAdmin()
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return NextResponse.json({
      requests: (data || []).map((x) => ({
        ...x,
        uid: x.user_id,
        plan: x.requested_plan,
        payerName: x.payer_name,
        reference: x.payment_reference,
        createdAt: x.created_at,
        reviewNotes: x.review_notes,
      })),
    });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}
export async function PATCH(req: NextRequest) {
  try {
    const u = await requireAdmin(req);
    const { id, decision, notes } = await req.json();
    if (!id || !["approve", "reject"].includes(decision))
      return NextResponse.json({ error: "Invalid decision." }, { status: 400 });
    const db = supabaseAdmin();
    if (decision === "approve") {
      const { error } = await db.rpc("admin_approve_payment", {
        p_payment_id: id,
        p_admin_id: u.id,
        p_notes: String(notes || "").slice(0, 500),
      });
      if (error) throw error;
    } else {
      const { data, error } = await db
        .from("payment_requests")
        .update({
          status: "rejected",
          reviewed_by: u.id,
          reviewed_at: new Date().toISOString(),
          review_notes: String(notes || "").slice(0, 500),
        })
        .eq("id", id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Request not pending.");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Review failed.");
  }
}
