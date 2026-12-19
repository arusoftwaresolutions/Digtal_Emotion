import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const db = supabaseAdmin();

    const { data, error } = await db
      .from("notifications")
      .select(
        "id, type, title, message, is_read, created_at, payment_request_id",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) throw error;

    return NextResponse.json({ notifications: data || [] });
  } catch (e) {
    return jsonError(e, "Could not load notifications.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Notification ID is required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { error } = await db
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Could not update notification.");
  }
}
