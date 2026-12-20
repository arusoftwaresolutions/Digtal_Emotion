import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 100 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function verifyReceiptFile(
  file: File,
  mimeType: string,
): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  return false;
}

export async function POST(req: NextRequest) {
  let uploadedPath: string | null = null;

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);

    if (contentLength > MAX_REQUEST_SIZE) {
      return NextResponse.json(
        { error: "The request is too large. Maximum receipt size is 5 MB." },
        { status: 413 },
      );
    }

    const u = await requireUser(req);
    const db = supabaseAdmin();

    const { data: profile, error: profileError } = await db
      .from("profiles")
      .select("plan, premium_until, disabled")
      .eq("id", u.id)
      .maybeSingle();

    if (profileError) throw profileError;

    if (!profile || profile.disabled) {
      return NextResponse.json(
        { error: "Your account is unavailable." },
        { status: 403 },
      );
    }

    if (
      profile.plan === "premium" &&
      profile.premium_until &&
      new Date(profile.premium_until).getTime() > Date.now()
    ) {
      return NextResponse.json(
        { error: "Your Premium subscription is already active." },
        { status: 409 },
      );
    }

    const form = await req.formData();

    const requestedPlan = form.get("plan");

    if (
      requestedPlan !== "premium_monthly" &&
      requestedPlan !== "premium_yearly"
    ) {
      return NextResponse.json(
        { error: "Select a valid Premium plan." },
        { status: 400 },
      );
    }

    const payerName = String(form.get("payerName") || "")
      .trim()
      .slice(0, 80);

    const receipt = form.get("receipt");

    if (!payerName) {
      return NextResponse.json(
        { error: "Enter the payer name." },
        { status: 400 },
      );
    }

    if (!(receipt instanceof File)) {
      return NextResponse.json(
        { error: "Upload your payment receipt screenshot." },
        { status: 400 },
      );
    }

    const extension = ALLOWED_TYPES[receipt.type];

    if (!extension) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are allowed." },
        { status: 400 },
      );
    }

    if (receipt.size <= 0 || receipt.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Receipt image must be between 1 byte and 5 MB." },
        { status: 400 },
      );
    }

    const validImage = await verifyReceiptFile(receipt, receipt.type);

    if (!validImage) {
      return NextResponse.json(
        { error: "The uploaded file is not a valid image." },
        { status: 400 },
      );
    }

    const { data: pending, error: pendingError } = await db
      .from("payment_requests")
      .select("id")
      .eq("user_id", u.id)
      .eq("status", "pending")
      .limit(1)
      .maybeSingle();

    if (pendingError) throw pendingError;

    if (pending) {
      return NextResponse.json(
        { error: "You already have a payment request awaiting review." },
        { status: 409 },
      );
    }

    const filePath = `${u.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await db.storage
      .from("payment-receipts")
      .upload(filePath, receipt, {
        contentType: receipt.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    uploadedPath = filePath;

    const { data, error } = await db
      .from("payment_requests")
      .insert({
        user_id: u.id,
        email: u.email,
        requested_plan: requestedPlan,
        payer_name: payerName,
        receipt_path: filePath,
      })
      .select("id")
      .single();

    if (error) throw error;

    uploadedPath = null;

    return NextResponse.json({
      ok: true,
      id: data.id,
    });
  } catch (error) {
    if (uploadedPath) {
      try {
        const { error: cleanupError } = await supabaseAdmin()
          .storage.from("payment-receipts")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error(
            "Payment receipt cleanup failed:",
            cleanupError.message,
          );
        }
      } catch (cleanupError) {
        console.error("Payment receipt cleanup failed:", cleanupError);
      }
    }

    return jsonError(error, "Could not submit payment receipt.");
  }
}
