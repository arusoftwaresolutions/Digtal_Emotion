import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const db = supabaseAdmin();

    const [complaintResult, paymentResult] = await Promise.all([
      db
        .from("payment_complaints")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),

      db
        .from("payment_requests")
        .select("id, requested_plan, review_notes, reviewed_at, created_at")
        .eq("user_id", user.id)
        .eq("status", "rejected")
        .order("created_at", { ascending: false }),
    ]);

    if (complaintResult.error) throw complaintResult.error;
    if (paymentResult.error) throw paymentResult.error;

    return NextResponse.json({
      complaints: complaintResult.data || [],
      rejectedPayments: paymentResult.data || [],
    });
  } catch (e) {
    return jsonError(e, "Could not load complaints.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);
    const body = await req.json();

    const paymentRequestId = String(body.paymentRequestId || "").trim();

    const message = String(body.message || "").trim();

    if (!paymentRequestId) {
      return NextResponse.json(
        { error: "Payment request is required." },
        { status: 400 },
      );
    }

    if (message.length < 10 || message.length > 2000) {
      return NextResponse.json(
        { error: "Your complaint must be between 10 and 2,000 characters." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    // Verify that this rejected payment belongs to the current user.
    const { data: payment, error: paymentError } = await db
      .from("payment_requests")
      .select("id, status")
      .eq("id", paymentRequestId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (paymentError) throw paymentError;

    if (!payment || payment.status !== "rejected") {
      return NextResponse.json(
        {
          error: "You can only complain about your rejected payment requests.",
        },
        { status: 403 },
      );
    }

    const { data, error } = await db
      .from("payment_complaints")
      .insert({
        payment_request_id: paymentRequestId,
        user_id: user.id,
        message,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "You have already submitted a complaint for this payment." },
          { status: 409 },
        );
      }

      throw error;
    }

    return NextResponse.json({ ok: true, complaint: data }, { status: 201 });
  } catch (e) {
    return jsonError(e, "Could not submit complaint.");
  }
}
