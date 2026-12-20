import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const RECEIPT_BUCKET = "payment-receipts";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface PaymentRequestRow {
  id: string;
  user_id: string;
  email: string;
  requested_plan: string;
  payer_name: string;
  status: string;
  receipt_path: string | null;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  review_notes: string | null;
}

function validReceiptPath(path: unknown, userId: string): path is string {
  if (typeof path !== "string" || !path || path.length > 500) {
    return false;
  }

  if (
    path.startsWith("/") ||
    path.includes("\\") ||
    path.split("/").some((part) => !part || part === "." || part === "..")
  ) {
    return false;
  }

  return path.startsWith(`${userId}/`);
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("payment_requests")
      .select(
        [
          "id",
          "user_id",
          "email",
          "requested_plan",
          "payer_name",
          "status",
          "receipt_path",
          "created_at",
          "reviewed_at",
          "reviewed_by",
          "review_notes",
        ].join(", "),
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw error;

    const rows = (data || []) as unknown as PaymentRequestRow[];

    const requests = await Promise.all(
      rows.map(async (payment) => {
        let receiptUrl: string | null = null;

        if (validReceiptPath(payment.receipt_path, payment.user_id)) {
          const { data: signed, error: signedError } = await db.storage
            .from(RECEIPT_BUCKET)
            .createSignedUrl(payment.receipt_path, 600);

          if (signedError) {
            console.error("Could not create payment receipt URL:", signedError);
          } else {
            receiptUrl = signed.signedUrl;
          }
        }

        return {
          ...payment,
          uid: payment.user_id,
          plan: payment.requested_plan,
          payerName: payment.payer_name,
          createdAt: payment.created_at,
          reviewNotes: payment.review_notes,
          receiptUrl,
        };
      }),
    );

    return NextResponse.json({ requests });
  } catch (error) {
    return jsonError(error, "Could not load payment requests.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json();

    const id = body?.id;
    const decision = body?.decision;

    const notes =
      typeof body?.notes === "string" ? body.notes.trim().slice(0, 500) : "";

    if (
      typeof id !== "string" ||
      !UUID_PATTERN.test(id) ||
      !["approve", "reject"].includes(decision)
    ) {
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

    const { data, error: paymentError } = await db
      .from("payment_requests")
      .select("id, user_id, email, requested_plan, status, receipt_path")
      .eq("id", id)
      .maybeSingle();

    if (paymentError) throw paymentError;

    const payment = data as unknown as Pick<
      PaymentRequestRow,
      "id" | "user_id" | "email" | "requested_plan" | "status" | "receipt_path"
    > | null;

    if (!payment) {
      return NextResponse.json(
        { error: "Payment request not found." },
        { status: 404 },
      );
    }

    if (
      !["premium_monthly", "premium_yearly"].includes(payment.requested_plan)
    ) {
      return NextResponse.json(
        { error: "The payment request contains an invalid plan." },
        { status: 409 },
      );
    }

    // Pending requests and previously rejected requests can both be reviewed.
    // This is intentional: an admin may reconsider a rejected payment after
    // reviewing a user's complaint.
    if (!["pending", "rejected"].includes(payment.status)) {
      return NextResponse.json(
        { error: "This payment request has already been reviewed." },
        { status: 409 },
      );
    }

    const isReconsideration = payment.status === "rejected";

    if (decision === "approve") {
      // The database function locks the request and accepts both pending
      // and rejected statuses before activating the Premium subscription.
      const { error: approvalError } = await db.rpc("admin_approve_payment", {
        p_payment_id: id,
        p_admin_id: admin.id,
        p_notes: notes,
      });

      if (approvalError) throw approvalError;

      let receiptDeleted = false;

      if (payment.receipt_path) {
        if (!validReceiptPath(payment.receipt_path, payment.user_id)) {
          console.error(
            "Invalid receipt path for approved payment:",
            payment.id,
          );
        } else {
          const { error: storageError } = await db.storage
            .from(RECEIPT_BUCKET)
            .remove([payment.receipt_path]);

          if (storageError) {
            console.error(
              "Could not delete approved payment receipt:",
              storageError,
            );
          } else {
            const { error: updateError } = await db
              .from("payment_requests")
              .update({ receipt_path: null })
              .eq("id", id)
              .eq("status", "approved");

            if (updateError) {
              console.error(
                "Could not clear approved receipt path:",
                updateError,
              );
            } else {
              receiptDeleted = true;
            }
          }
        }
      }

      const notificationTitle = isReconsideration
        ? "Payment reconsideration approved"
        : "Premium payment approved";

      const notificationMessage = isReconsideration
        ? "Your payment complaint has been reviewed and your previously rejected payment has now been approved. Your Premium subscription is active."
        : "Your payment has been approved. Your Premium subscription is now active.";

      const { error: notificationError } = await db
        .from("notifications")
        .insert({
          user_id: payment.user_id,
          payment_request_id: payment.id,
          type: "payment_review",
          title: notificationTitle,
          message: notificationMessage,
        });

      if (notificationError) {
        console.error("Approval notification error:", notificationError);
      }

      return NextResponse.json({
        ok: true,
        receiptDeleted,
        notificationCreated: !notificationError,
        reconsideration: isReconsideration,
      });
    }

    // Rejection can also be repeated after a complaint has been reviewed.
    // The conditional update prevents overwriting an approved or otherwise
    // changed request.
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
        {
          error:
            "This payment request has changed or has already been reviewed. Refresh and try again.",
        },
        { status: 409 },
      );
    }

    const rejectionTitle = isReconsideration
      ? "Payment complaint reviewed"
      : "Premium payment needs review";

    const rejectionMessage = isReconsideration
      ? `Your payment complaint has been reviewed. The payment request remains rejected. Reason: ${notes}`
      : `Your payment request was rejected. Reason: ${notes}`;

    const { error: notificationError } = await db.from("notifications").insert({
      user_id: payment.user_id,
      payment_request_id: payment.id,
      type: "payment_review",
      title: rejectionTitle,
      message: rejectionMessage,
    });

    if (notificationError) {
      console.error("Rejection notification error:", notificationError);
    }

    return NextResponse.json({
      ok: true,
      notificationCreated: !notificationError,
      reconsideration: isReconsideration,
    });
  } catch (error) {
    return jsonError(error, "Payment review failed.");
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(req);

    const body = await req.json();
    const id = body?.id;

    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      return NextResponse.json(
        { error: "A valid payment request ID is required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data, error: fetchError } = await db
      .from("payment_requests")
      .select("id, user_id, status, receipt_path")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) throw fetchError;

    const payment = data as unknown as Pick<
      PaymentRequestRow,
      "id" | "user_id" | "status" | "receipt_path"
    > | null;

    if (!payment) {
      return NextResponse.json(
        { error: "Payment request not found." },
        { status: 404 },
      );
    }

    if (payment.status !== "approved") {
      return NextResponse.json(
        {
          error: "Only approved payment requests can be deleted here.",
        },
        { status: 409 },
      );
    }

    if (
      payment.receipt_path &&
      !validReceiptPath(payment.receipt_path, payment.user_id)
    ) {
      return NextResponse.json(
        { error: "The receipt storage path is invalid." },
        { status: 409 },
      );
    }

    // Delete the database record first. This avoids removing the receipt
    // while leaving an approved payment record behind if DB deletion fails.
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

    let receiptDeleted = !payment.receipt_path;

    if (payment.receipt_path) {
      const { error: storageError } = await db.storage
        .from(RECEIPT_BUCKET)
        .remove([payment.receipt_path]);

      if (storageError) {
        console.error(
          "Could not delete receipt for deleted payment request:",
          payment.id,
          storageError,
        );
      } else {
        receiptDeleted = true;
      }
    }

    return NextResponse.json({
      ok: true,
      receiptDeleted,
    });
  } catch (error) {
    return jsonError(error, "Could not delete payment request.");
  }
}
