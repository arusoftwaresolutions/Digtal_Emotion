import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("payment_complaints")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw error;

    const complaints = await Promise.all(
      (data || []).map(async (complaint) => {
        const { data: payment } = await db
          .from("payment_requests")
          .select("email, requested_plan, payer_name")
          .eq("id", complaint.payment_request_id)
          .maybeSingle();

        return {
          ...complaint,
          email: payment?.email || "Unknown user",
          plan: payment?.requested_plan || "Unknown plan",
          payerName: payment?.payer_name || "",
        };
      }),
    );

    return NextResponse.json({ complaints });
  } catch (e) {
    return jsonError(e, "Could not load complaints.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    const { id, response } = await req.json();

    const complaintId = String(id || "").trim();
    const adminResponse = String(response || "").trim();

    if (!complaintId) {
      return NextResponse.json(
        { error: "Complaint ID is required." },
        { status: 400 },
      );
    }

    if (adminResponse.length < 5 || adminResponse.length > 2000) {
      return NextResponse.json(
        { error: "Your response must be between 5 and 2,000 characters." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: complaint, error: fetchError } = await db
      .from("payment_complaints")
      .select("id, user_id, payment_request_id, status")
      .eq("id", complaintId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (!complaint || complaint.status !== "open") {
      return NextResponse.json(
        { error: "This complaint is not open." },
        { status: 409 },
      );
    }

    const { data: updated, error: updateError } = await db
      .from("payment_complaints")
      .update({
        status: "resolved",
        admin_response: adminResponse,
        reviewed_by: admin.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", complaintId)
      .eq("status", "open")
      .select("id")
      .maybeSingle();

    if (updateError) throw updateError;

    if (!updated) {
      return NextResponse.json(
        { error: "This complaint has already been reviewed." },
        { status: 409 },
      );
    }

    const { error: notificationError } = await db.from("notifications").insert({
      user_id: complaint.user_id,
      payment_request_id: complaint.payment_request_id,
      type: "payment_complaint",
      title: "Your payment complaint has been reviewed",
      message: `The admin has responded to your complaint: ${adminResponse}`,
    });

    if (notificationError) {
      console.error("[COMPLAINT NOTIFICATION ERROR]", notificationError);
    }

    return NextResponse.json({
      ok: true,
      notificationCreated: !notificationError,
    });
  } catch (e) {
    return jsonError(e, "Could not review complaint.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(req);

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Complaint ID is required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: complaint, error: fetchError } = await db
      .from("payment_complaints")
      .select("id, user_id, payment_request_id")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (!complaint) {
      return NextResponse.json(
        { error: "Complaint not found." },
        { status: 404 },
      );
    }

    const { error: deleteError } = await db
      .from("payment_complaints")
      .delete()
      .eq("id", id);

    if (deleteError) throw deleteError;

    // Remove the matching complaint-response notification as well.
    const { error: notificationError } = await db
      .from("notifications")
      .delete()
      .eq("user_id", complaint.user_id)
      .eq("payment_request_id", complaint.payment_request_id)
      .eq("type", "payment_complaint");

    if (notificationError) {
      console.error(
        "Could not delete complaint notification:",
        notificationError,
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Could not delete complaint.");
  }
}
