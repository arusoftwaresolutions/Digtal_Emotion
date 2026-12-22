import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

const COUPON_FIELDS =
  "id,code,duration_days,max_redemptions,redemption_count,starts_at,expires_at,is_active,created_at";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseCoupon(body: Record<string, unknown>) {
  const code =
    typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

  const durationDays = Number(body.duration_days);

  const maxRedemptions =
    body.max_redemptions === null ||
    body.max_redemptions === "" ||
    body.max_redemptions === undefined
      ? null
      : Number(body.max_redemptions);

  const startsAt =
    typeof body.starts_at === "string" && body.starts_at
      ? new Date(body.starts_at)
      : null;

  const expiresAt =
    typeof body.expires_at === "string" && body.expires_at
      ? new Date(body.expires_at)
      : null;

  if (!/^[A-Z0-9_-]{3,100}$/.test(code)) {
    throw new Error(
      "Coupon code must be 3–100 characters and contain only letters, numbers, hyphens or underscores.",
    );
  }

  if (
    !Number.isInteger(durationDays) ||
    durationDays < 1 ||
    durationDays > 3650
  ) {
    throw new Error("Duration must be between 1 and 3650 days.");
  }

  if (
    maxRedemptions !== null &&
    (!Number.isInteger(maxRedemptions) || maxRedemptions < 1)
  ) {
    throw new Error(
      "Maximum redemptions must be a positive whole number or left empty for unlimited use.",
    );
  }

  if (
    (startsAt && Number.isNaN(startsAt.getTime())) ||
    (expiresAt && Number.isNaN(expiresAt.getTime()))
  ) {
    throw new Error("Please provide valid availability dates.");
  }

  if (startsAt && expiresAt && expiresAt <= startsAt) {
    throw new Error("Expiry date must be later than the start date.");
  }

  return {
    code,
    duration_days: durationDays,
    max_redemptions: maxRedemptions,
    starts_at: startsAt?.toISOString() || null,
    expires_at: expiresAt?.toISOString() || null,
  };
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const db = supabaseAdmin();

    const { data: coupons, error: couponError } = await db
      .from("premium_coupons")
      .select(COUPON_FIELDS)
      .order("created_at", { ascending: false });

    if (couponError) throw couponError;

    const { data: redemptions, error: redemptionError } = await db
      .from("premium_coupon_redemptions")
      .select("id,coupon_id,user_id,redeemed_at,duration_days,premium_until")
      .order("redeemed_at", { ascending: false });

    if (redemptionError) throw redemptionError;

    const userIds = [
      ...new Set((redemptions || []).map((item) => item.user_id)),
    ];

    let profiles: {
      id: string;
      email: string | null;
      display_name: string | null;
    }[] = [];

    if (userIds.length) {
      const { data, error } = await db
        .from("profiles")
        .select("id,email,display_name")
        .in("id", userIds);

      if (error) throw error;
      profiles = data || [];
    }

    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    const history = (redemptions || []).map((item) => {
      const profile = profileMap.get(item.user_id);

      return {
        ...item,
        email: profile?.email || "Unknown user",
        display_name: profile?.display_name || "",
      };
    });

    return NextResponse.json({
      coupons: coupons || [],
      redemptions: history,
    });
  } catch (error) {
    return jsonError(error, "Could not load coupons.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid coupon information." },
        { status: 400 },
      );
    }

    let coupon;

    try {
      coupon = parseCoupon(body);
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Invalid coupon information.",
        },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("premium_coupons")
      .insert({
        ...coupon,
        is_active: true,
        created_by: admin.id,
      })
      .select(COUPON_FIELDS)
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A coupon with this code already exists." },
          { status: 409 },
        );
      }

      throw error;
    }

    return NextResponse.json({ success: true, coupon: data });
  } catch (error) {
    return jsonError(error, "Could not create coupon.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin(req);

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!isObject(body) || typeof body.id !== "string" || !body.id.trim()) {
      return NextResponse.json(
        { error: "A valid coupon ID is required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    // Activation/deactivation operation.
    if (typeof body.is_active === "boolean") {
      const { data, error } = await db
        .from("premium_coupons")
        .update({ is_active: body.is_active })
        .eq("id", body.id)
        .select(COUPON_FIELDS)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return NextResponse.json(
          { error: "Coupon not found." },
          { status: 404 },
        );
      }

      return NextResponse.json({ success: true, coupon: data });
    }

    // Full coupon edit operation.
    let updates;

    try {
      updates = parseCoupon(body);
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Invalid coupon information.",
        },
        { status: 400 },
      );
    }

    // Check current redemption count before accepting a new limit.
    const { data: existing, error: existingError } = await db
      .from("premium_coupons")
      .select("id,redemption_count")
      .eq("id", body.id)
      .maybeSingle();

    if (existingError) throw existingError;

    if (!existing) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    if (
      updates.max_redemptions !== null &&
      updates.max_redemptions < existing.redemption_count
    ) {
      return NextResponse.json(
        {
          error: `This coupon already has ${existing.redemption_count} redemptions. The maximum cannot be lower than that.`,
        },
        { status: 400 },
      );
    }

    const { data, error } = await db
      .from("premium_coupons")
      .update(updates)
      .eq("id", body.id)
      .select(COUPON_FIELDS)
      .maybeSingle();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "Another coupon already uses this code." },
          { status: 409 },
        );
      }

      throw error;
    }

    if (!data) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Coupon updated successfully.",
      coupon: data,
    });
  } catch (error) {
    return jsonError(error, "Could not update coupon.");
  }
}
