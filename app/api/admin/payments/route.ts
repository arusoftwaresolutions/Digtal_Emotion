import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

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
    return jsonError(e, "Could not load payment requests.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);

    const body = await req.json();
    const id = body.id;
    const decision = body.decision;
    const notes = String(body.notes || "")
      .trim()
      .slice(0, 500);

    if (!id || !["approve", "reject"].includes(decision)) {
      return NextResponse.json(
        { error: "Invalid payment decision." },
        { status: 400 },
      );
    }

    if (decision === "reject" && notes.length < 5) {
      return NextResponse.json(
        {
          error: "Please provide a rejection reason of at least 5 characters.",
        },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: payment, error: paymentError } = await db
      .from("payment_requests")
      .select("id, user_id, email, requested_plan, status, receipt_path")
      .eq("id", id)
      .maybeSingle();

    if (paymentError) throw paymentError;

    if (!payment) {
      return NextResponse.json(
        { error: "Payment request not found." },
        { status: 404 },
      );
    }

    if (decision === "approve") {
      if (!["pending", "rejected"].includes(payment.status)) {
        return NextResponse.json(
          { error: "This payment request cannot be approved." },
          { status: 409 },
        );
      }

      const { error: approvalError } = await db.rpc("admin_approve_payment", {
        p_payment_id: id,
        p_admin_id: admin.id,
        p_notes: notes,
      });

      if (approvalError) throw approvalError;

      let receiptDeleted = false;

      if (payment.receipt_path) {
        const { error: storageError } = await db.storage
          .from("payment-receipts")
          .remove([payment.receipt_path]);

        if (!storageError) {
          const { error: updateError } = await db
            .from("payment_requests")
            .update({ receipt_path: null })
            .eq("id", id);

          if (!updateError) {
            receiptDeleted = true;
          } else {
            console.error("Could not clear receipt_path:", updateError);
          }
        } else {
          console.error("Could not delete payment receipt:", storageError);
        }
      }

      const { error: notificationError } = await db
        .from("notifications")
        .insert({
          user_id: payment.user_id,
          payment_request_id: payment.id,
          type: "payment_review",
          title: "Premium payment approved",
          message:
            "Your payment has been approved. Your Premium subscription is now active.",
        });

      if (notificationError) {
        console.error("Approval notification error:", notificationError);
      }

      return NextResponse.json({
        ok: true,
        receiptDeleted,
        notificationCreated: !notificationError,
      });
    }

    // Allow rejection of both pending and previously rejected requests.
    if (!["pending", "rejected"].includes(payment.status)) {
      return NextResponse.json(
        { error: "This payment request cannot be rejected." },
        { status: 409 },
      );
    }

    const { data: rejected, error: rejectError } = await db
      .from("payment_requests")
      .update({
        status: "rejected",
        reviewed_by: admin.id,
        reviewed_at: new Date().toISOString(),
        review_notes: notes,
      })
      .eq("id", id)
      .in("status", ["pending", "rejected"])
      .select("id")
      .maybeSingle();

    if (rejectError) throw rejectError;

    if (!rejected) {
      return NextResponse.json(
        { error: "This payment request has changed. Refresh and try again." },
        { status: 409 },
      );
    }

    const { error: notificationError } = await db.from("notifications").insert({
      user_id: payment.user_id,
      payment_request_id: payment.id,
      type: "payment_review",
      title: "Premium payment needs review",
      message: `Your payment request was rejected. Reason: ${notes}`,
    });

    if (notificationError) {
      console.error("Rejection notification error:", notificationError);
    }

    return NextResponse.json({
      ok: true,
      notificationCreated: !notificationError,
    });
  } catch (e) {
    return jsonError(e, "Payment review failed.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(req);

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Payment request ID is required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: payment, error: fetchError } = await db
      .from("payment_requests")
      .select("id, status, receipt_path")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;

    if (!payment) {
      return NextResponse.json(
        { error: "Payment request not found." },
        { status: 404 },
      );
    }

    if (payment.status !== "approved") {
      return NextResponse.json(
        { error: "Only approved payment requests can be deleted here." },
        { status: 409 },
      );
    }

    if (payment.receipt_path) {
      const { error: storageError } = await db.storage
        .from("payment-receipts")
        .remove([payment.receipt_path]);

      if (storageError) throw storageError;
    }

    const { data: deleted, error: deleteError } = await db
      .from("payment_requests")
      .delete()
      .eq("id", id)
      .eq("status", "approved")
      .select("id")
      .maybeSingle();

    if (deleteError) throw deleteError;

    if (!deleted) {
      return NextResponse.json(
        { error: "The request changed. Refresh and try again." },
        { status: 409 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Could not delete payment request.");
  }
}
