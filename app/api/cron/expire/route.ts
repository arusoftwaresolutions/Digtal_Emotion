import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = supabaseAdmin();
  const now = new Date();
  const nowISO = now.toISOString();
  const sevenDaysAgo = new Date(
    now.getTime() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  // 1. Expire published experiences and remove their photos.
  const { data: experiences, error: experienceError } = await db
    .from("experiences")
    .select("id,content")
    .eq("status", "published")
    .lte("expires_at", nowISO)
    .limit(100);

  if (experienceError) {
    return NextResponse.json(
      { error: experienceError.message },
      { status: 500 },
    );
  }

  let expired = 0;

  for (const exp of experiences || []) {
    const paths = (exp.content?.photos || [])
      .map((p: any) => p.path)
      .filter((p: string) => typeof p === "string" && /^[0-9a-f-]+\//i.test(p));

    if (paths.length) {
      const { error } = await db.storage.from("experience-media").remove(paths);

      if (error) continue;
    }

    const { error } = await db
      .from("experiences")
      .update({ status: "expired" })
      .eq("id", exp.id);

    if (!error) expired++;
  }

  // 2. Expire Premium subscriptions.
  const { data: expiredProfiles, error: subscriptionError } = await db
    .from("profiles")
    .update({
      plan: "free",
      premium_started_at: null,
      premium_until: null,
      updated_at: nowISO,
    })
    .eq("plan", "premium")
    .lte("premium_until", nowISO)
    .select("id");

  if (subscriptionError) {
    return NextResponse.json(
      { error: subscriptionError.message },
      { status: 500 },
    );
  }

  // 3. Find rejected payment requests old enough for cleanup.
  const { data: rejectedPayments, error: paymentError } = await db
    .from("payment_requests")
    .select("id,receipt_path,reviewed_at")
    .eq("status", "rejected")
    .not("reviewed_at", "is", null)
    .lte("reviewed_at", sevenDaysAgo)
    .limit(200);

  if (paymentError) {
    return NextResponse.json({ error: paymentError.message }, { status: 500 });
  }

  let paymentsDeleted = 0;

  const paymentIds = (rejectedPayments || []).map((p) => p.id);

  if (paymentIds.length) {
    // Find complaints associated with these rejected payments.
    const { data: complaints, error: complaintError } = await db
      .from("payment_complaints")
      .select("payment_request_id,status,reviewed_at")
      .in("payment_request_id", paymentIds);

    if (complaintError) {
      return NextResponse.json(
        { error: complaintError.message },
        { status: 500 },
      );
    }

    const complaintMap = new Map(
      (complaints || []).map((c) => [c.payment_request_id, c]),
    );

    for (const payment of rejectedPayments || []) {
      const complaint = complaintMap.get(payment.id);

      // If a complaint is still open, preserve the payment request.
      if (complaint && complaint.status !== "resolved") {
        continue;
      }

      // For resolved complaints, wait 7 days after the latest
      // payment review or complaint response.
      let cleanupDate = new Date(payment.reviewed_at).getTime();

      if (complaint?.reviewed_at) {
        cleanupDate = Math.max(
          cleanupDate,
          new Date(complaint.reviewed_at).getTime(),
        );
      }

      if (cleanupDate > new Date(sevenDaysAgo).getTime()) {
        continue;
      }

      // Delete the receipt first. If deletion fails, retry next run.
      if (payment.receipt_path) {
        const { error: storageError } = await db.storage
          .from("payment-receipts")
          .remove([payment.receipt_path]);

        if (storageError) {
          continue;
        }
      }

      // Delete the payment request.
      // Related complaints cascade; notification references become NULL.
      const { error: deleteError } = await db
        .from("payment_requests")
        .delete()
        .eq("id", payment.id)
        .eq("status", "rejected");

      if (!deleteError) {
        paymentsDeleted++;
      }
    }
  }

  return NextResponse.json({
    expired,
    subscriptionsExpired: expiredProfiles?.length || 0,
    rejectedPaymentsDeleted: paymentsDeleted,
  });
}
