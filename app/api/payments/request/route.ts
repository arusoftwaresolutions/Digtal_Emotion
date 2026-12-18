import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: NextRequest) {
  let uploadedPath: string | null = null;

  try {
    const u = await requireUser(req);
    const form = await req.formData();

    const plan =
      form.get("plan") === "premium_yearly"
        ? "premium_yearly"
        : "premium_monthly";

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
        { error: "Receipt image must be smaller than 5 MB." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data: pending, error: pendingError } = await db
      .from("payment_requests")
      .select("id")
      .eq("user_id", u.id)
      .eq("status", "pending")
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
        requested_plan: plan,
        payer_name: payerName,
        receipt_path: filePath,
      })
      .select("id")
      .single();

    if (error) throw error;

    return NextResponse.json({ ok: true, id: data.id });
  } catch (e) {
    if (uploadedPath) {
      await supabaseAdmin()
        .storage.from("payment-receipts")
        .remove([uploadedPath]);
    }

    return jsonError(e, "Could not submit payment receipt.");
  }
}
