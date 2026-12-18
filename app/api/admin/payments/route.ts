import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw error;

    const requests = await Promise.all(
      (data || []).map(async (x) => {
        let receiptUrl: string | null = null;

        if (x.receipt_path) {
          const { data: signed, error: signedError } = await db.storage
            .from("payment-receipts")
            .createSignedUrl(x.receipt_path, 600);

          if (!signedError) receiptUrl = signed.signedUrl;
        }

        return {
          ...x,
          uid: x.user_id,
          plan: x.requested_plan,
          payerName: x.payer_name,
          createdAt: x.created_at,
          reviewNotes: x.review_notes,
          receiptUrl,
        };
      }),
    );

    return NextResponse.json({ requests });
  } catch (e) {
    return jsonError(e, "Unauthorized");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    const { id, decision, notes } = await req.json();

    if (!id || !["approve", "reject"].includes(decision)) {
      return NextResponse.json({ error: "Invalid decision." }, { status: 400 });
    }

    const db = supabaseAdmin();
    const reviewNotes = String(notes || "")
      .trim()
      .slice(0, 500);

    // Get the request before reviewing it.
    const { data: payment, error: fetchError } = await db
      .from("payment_requests")
      .select("id, user_id, requested_plan, status")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (!payment || payment.status !== "pending") {
      return NextResponse.json(
        { error: "This payment request is no longer pending." },
        { status: 409 },
      );
    }

    // Preserve the existing Premium activation process.
    if (decision === "approve") {
      const { error } = await db.rpc("admin_approve_payment", {
        p_payment_id: id,
        p_admin_id: admin.id,
        p_notes: reviewNotes,
      });

      if (error) throw error;
    } else {
      const { data, error } = await db
        .from("payment_requests")
        .update({
          status: "rejected",
          reviewed_by: admin.id,
          reviewed_at: new Date().toISOString(),
          review_notes: reviewNotes,
        })
        .eq("id", id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return NextResponse.json(
          { error: "This payment request is no longer pending." },
          { status: 409 },
        );
      }
    }

    // Create a notification for the user.
    const approved = decision === "approve";
    const planName =
      payment.requested_plan === "premium_yearly"
        ? "Yearly Premium"
        : "Monthly Premium";

    const title = approved
      ? "Your Premium payment was approved!"
      : "Your Premium payment was rejected";

    const message = approved
      ? `Your ${planName} request has been approved. Your Premium access is now activated.${
          reviewNotes ? ` Admin note: ${reviewNotes}` : ""
        }`
      : `Your ${planName} payment request was rejected.${
          reviewNotes
            ? ` Reason: ${reviewNotes}`
            : " Please contact support if you need clarification."
        }`;

    const { error: notificationError } = await db.from("notifications").insert({
      user_id: payment.user_id,
      payment_request_id: payment.id,
      type: "payment_review",
      title,
      message,
    });

    if (notificationError) {
      // The payment decision has already been saved.
      // Log the notification error separately.
      console.error("[PAYMENT NOTIFICATION ERROR]", notificationError);
    }

    return NextResponse.json({
      ok: true,
      notificationCreated: !notificationError,
    });
  } catch (e) {
    return jsonError(e, "Review failed.");
  }
}
