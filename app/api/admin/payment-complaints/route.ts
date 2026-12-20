import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
        const { data: payment, error: paymentError } = await db
          .from("payment_requests")
          .select(
            "email, requested_plan, payer_name, status, review_notes, reviewed_at",
          )
          .eq("id", complaint.payment_request_id)
          .maybeSingle();

        if (paymentError) {
          console.error(
            "Could not load complaint payment details:",
            paymentError,
          );
        }

        return {
          ...complaint,
          email: payment?.email || "Unknown user",
          plan: payment?.requested_plan || "Unknown plan",
          payerName: payment?.payer_name || "",
          paymentStatus: payment?.status || "unavailable",
          paymentReviewNotes: payment?.review_notes || "",
          paymentReviewedAt: payment?.reviewed_at || null,
        };
      }),
    );

    return NextResponse.json({ complaints });
  } catch (error) {
    return jsonError(error, "Could not load complaints.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json();

    const complaintId = typeof body?.id === "string" ? body.id.trim() : "";

    const adminResponse =
      typeof body?.response === "string" ? body.response.trim() : "";

    if (!UUID_PATTERN.test(complaintId)) {
      return NextResponse.json(
        { error: "A valid complaint ID is required." },
        { status: 400 },
      );
    }

    if (adminResponse.length < 5 || adminResponse.length > 2000) {
      return NextResponse.json(
        {
          error: "Your response must be between 5 and 2,000 characters.",
        },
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

    if (!complaint) {
      return NextResponse.json(
        { error: "Complaint not found." },
        { status: 404 },
      );
    }

    if (complaint.status !== "open") {
      return NextResponse.json(
        { error: "This complaint has already been reviewed." },
        { status: 409 },
      );
    }

    // Resolving a complaint records the admin's response.
    // It deliberately does not change the associated payment status.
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
      complaintResolved: true,
      paymentStatusChanged: false,
    });
  } catch (error) {
    return jsonError(error, "Could not review complaint.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(req);

    const body = await req.json();

    const id = typeof body?.id === "string" ? body.id.trim() : "";

    if (!UUID_PATTERN.test(id)) {
      return NextResponse.json(
        { error: "A valid complaint ID is required." },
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

    const { data: deleted, error: deleteError } = await db
      .from("payment_complaints")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (deleteError) throw deleteError;

    if (!deleted) {
      return NextResponse.json(
        { error: "The complaint could not be deleted." },
        { status: 409 },
      );
    }

    // A payment can have only one complaint, so remove the corresponding
    // complaint-response notifications when its complaint is deleted.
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

    return NextResponse.json({
      ok: true,
      notificationDeleted: !notificationError,
    });
  } catch (error) {
    return jsonError(error, "Could not delete complaint.");
  }
}
