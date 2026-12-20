import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MEDIA_BUCKET = "experience-media";
const PAYMENT_BUCKET = "payment-receipts";
const PAGE_LIMIT = 100;

function getPhotoPaths(content: unknown): string[] {
  if (!content || typeof content !== "object") {
    return [];
  }

  const photos = (content as { photos?: unknown }).photos;

  if (!Array.isArray(photos)) {
    return [];
  }

  return photos.flatMap((photo) => {
    if (!photo || typeof photo !== "object") {
      return [];
    }

    const path = (photo as { path?: unknown }).path;

    return typeof path === "string" ? [path] : [];
  });
}

function getValidOwnedPaths(paths: string[], ownerId: string): string[] {
  const prefix = `${ownerId}/`;

  return [...new Set(paths)].filter((path) => {
    if (
      !path.startsWith(prefix) ||
      path.includes("..") ||
      path.includes("\\") ||
      path.includes("?") ||
      path.includes("#")
    ) {
      return false;
    }

    const filename = path.slice(prefix.length);

    return (
      filename.length > 0 &&
      !filename.includes("/") &&
      /\.(jpg|png|webp|gif)$/i.test(filename)
    );
  });
}

export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = supabaseAdmin();
    const now = new Date();
    const nowISO = now.toISOString();

    const sevenDaysAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    // 1. Find published experiences that have expired,
    // plus previously expired experiences whose media cleanup
    // may need to be retried.
    const { data: experiences, error: experienceError } = await db
      .from("experiences")
      .select("id,owner_id,status,content")
      .in("status", ["published", "expired"])
      .lte("expires_at", nowISO)
      .limit(PAGE_LIMIT);

    if (experienceError) {
      throw experienceError;
    }

    let expired = 0;
    let mediaCleanupPending = 0;

    for (const experience of experiences || []) {
      // Mark a published experience as expired first.
      // Conditional update prevents overwriting another status.
      if (experience.status === "published") {
        const { data: updated, error: updateError } = await db
          .from("experiences")
          .update({
            status: "expired",
            updated_at: nowISO,
          })
          .eq("id", experience.id)
          .eq("status", "published")
          .select("id")
          .maybeSingle();

        if (updateError) {
          mediaCleanupPending++;
          continue;
        }

        if (!updated) {
          continue;
        }

        expired++;
      }

      const paths = getValidOwnedPaths(
        getPhotoPaths(experience.content),
        experience.owner_id,
      );

      if (paths.length === 0) {
        continue;
      }

      // Preserve photos still used by another draft or
      // currently published experience owned by the same user.
      const { data: otherExperiences, error: otherError } = await db
        .from("experiences")
        .select("content")
        .eq("owner_id", experience.owner_id)
        .neq("id", experience.id)
        .in("status", ["draft", "published"]);

      if (otherError) {
        mediaCleanupPending++;
        continue;
      }

      const stillUsed = new Set(
        (otherExperiences || []).flatMap((item) => getPhotoPaths(item.content)),
      );

      const pathsToRemove = paths.filter((path) => !stillUsed.has(path));

      if (pathsToRemove.length === 0) {
        continue;
      }

      const { error: storageError } = await db.storage
        .from(MEDIA_BUCKET)
        .remove(pathsToRemove);

      if (storageError) {
        // The experience remains expired.
        // The next cron execution will retry its media cleanup.
        mediaCleanupPending++;
      }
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
      throw subscriptionError;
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
      throw paymentError;
    }

    let paymentsDeleted = 0;

    const paymentIds = (rejectedPayments || []).map((payment) => payment.id);

    if (paymentIds.length > 0) {
      // Find complaints associated with these payments.
      const { data: complaints, error: complaintError } = await db
        .from("payment_complaints")
        .select("payment_request_id,status,reviewed_at")
        .in("payment_request_id", paymentIds);

      if (complaintError) {
        throw complaintError;
      }

      const complaintMap = new Map(
        (complaints || []).map((complaint) => [
          complaint.payment_request_id,
          complaint,
        ]),
      );

      for (const payment of rejectedPayments || []) {
        const complaint = complaintMap.get(payment.id);

        // Preserve payments with unresolved complaints.
        if (complaint && complaint.status !== "resolved") {
          continue;
        }

        // Wait seven days after the latest review activity.
        let cleanupDate = new Date(payment.reviewed_at).getTime();

        if (complaint?.reviewed_at) {
          cleanupDate = Math.max(
            cleanupDate,
            new Date(complaint.reviewed_at).getTime(),
          );
        }

        if (
          !Number.isFinite(cleanupDate) ||
          cleanupDate > new Date(sevenDaysAgo).getTime()
        ) {
          continue;
        }

        // Delete receipt before deleting its database record.
        // A failed storage deletion can be retried next time.
        if (payment.receipt_path) {
          const { error: storageError } = await db.storage
            .from(PAYMENT_BUCKET)
            .remove([payment.receipt_path]);

          if (storageError) {
            continue;
          }
        }

        const { data: deleted, error: deleteError } = await db
          .from("payment_requests")
          .delete()
          .eq("id", payment.id)
          .eq("status", "rejected")
          .select("id")
          .maybeSingle();

        if (!deleteError && deleted) {
          paymentsDeleted++;
        }
      }
    }

    return NextResponse.json({
      expired,
      mediaCleanupPending,
      subscriptionsExpired: expiredProfiles?.length || 0,
      rejectedPaymentsDeleted: paymentsDeleted,
    });
  } catch (error) {
    console.error("Experience expiration cron failed:", error);

    return NextResponse.json(
      { error: "Expiration cleanup failed." },
      { status: 500 },
    );
  }
}
