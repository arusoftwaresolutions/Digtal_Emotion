import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const COUPON_ERRORS: Record<string, string> = {
  COUPON_NOT_FOUND:
    "This coupon code does not exist. Check the code and try again.",
  COUPON_INACTIVE: "This coupon has been deactivated.",
  COUPON_NOT_STARTED: "This coupon is not available yet.",
  COUPON_EXPIRED: "This coupon has expired.",
  COUPON_FULLY_REDEEMED: "This coupon has reached its redemption limit.",
  COUPON_ALREADY_USED: "You have already redeemed this coupon.",
  ACCOUNT_DISABLED: "Your account is disabled.",
  PROFILE_NOT_FOUND: "Your account profile could not be found.",
  INVALID_COUPON_INPUT: "Enter a valid coupon code.",
};

export async function POST(req: NextRequest) {
  try {
    const auth = await requireUser(req);

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const code =
      typeof body === "object" &&
      body !== null &&
      "code" in body &&
      typeof body.code === "string"
        ? body.code.trim().toUpperCase()
        : "";

    if (!code || code.length > 100) {
      return NextResponse.json(
        { error: "Enter a valid coupon code." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data, error } = await db.rpc("redeem_premium_coupon", {
      p_user_id: auth.id,
      p_code: code,
    });

    if (error) {
      const message =
        COUPON_ERRORS[error.message] ||
        "Could not redeem this coupon. Please try again.";

      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (!data || data.success !== true || !data.premium_until) {
      return NextResponse.json(
        { error: "Coupon redemption could not be confirmed." },
        { status: 500 },
      );
    }

    // Notification failure must not undo a successful redemption.
    try {
      const expiry = new Date(data.premium_until);

      await db.from("notifications").insert({
        user_id: auth.id,
        type: "premium_coupon",
        title: "Premium activated!",
        message: `Your ${data.duration_days}-day Premium coupon was successfully redeemed. Your Premium access is active until ${expiry.toLocaleDateString()}.`,
      });
    } catch (notificationError) {
      console.error("Coupon notification error:", notificationError);
    }

    return NextResponse.json({
      success: true,
      message:
        "Coupon redeemed successfully. Your Premium access is now active!",
      duration_days: data.duration_days,
      premium_until: data.premium_until,
    });
  } catch (error) {
    return jsonError(error, "Could not redeem coupon.");
  }
}
