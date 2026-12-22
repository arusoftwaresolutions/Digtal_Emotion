import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

export const runtime = "nodejs";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const db = supabaseAdmin();

    const { data: coupons, error: couponError } = await db
      .from("premium_coupons")
      .select(
        "id,code,duration_days,max_redemptions,redemption_count,starts_at,expires_at,is_active,created_at",
      )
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
      return NextResponse.json(
        {
          error:
            "Coupon code must be 3–100 characters and contain only letters, numbers, hyphens or underscores.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(durationDays) ||
      durationDays < 1 ||
      durationDays > 3650
    ) {
      return NextResponse.json(
        { error: "Duration must be between 1 and 3650 days." },
        { status: 400 },
      );
    }

    if (
      maxRedemptions !== null &&
      (!Number.isInteger(maxRedemptions) || maxRedemptions < 1)
    ) {
      return NextResponse.json(
        {
          error:
            "Maximum redemptions must be a positive whole number, or left empty for unlimited use.",
        },
        { status: 400 },
      );
    }

    if (
      (startsAt && Number.isNaN(startsAt.getTime())) ||
      (expiresAt && Number.isNaN(expiresAt.getTime()))
    ) {
      return NextResponse.json(
        { error: "Please provide valid availability dates." },
        { status: 400 },
      );
    }

    if (startsAt && expiresAt && expiresAt <= startsAt) {
      return NextResponse.json(
        { error: "Expiry date must be later than the start date." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("premium_coupons")
      .insert({
        code,
        duration_days: durationDays,
        max_redemptions: maxRedemptions,
        starts_at: startsAt?.toISOString() || null,
        expires_at: expiresAt?.toISOString() || null,
        is_active: true,
        created_by: admin.id,
      })
      .select(
        "id,code,duration_days,max_redemptions,redemption_count,starts_at,expires_at,is_active,created_at",
      )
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

    if (
      !isObject(body) ||
      typeof body.id !== "string" ||
      typeof body.is_active !== "boolean"
    ) {
      return NextResponse.json(
        { error: "A coupon ID and active status are required." },
        { status: 400 },
      );
    }

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("premium_coupons")
      .update({ is_active: body.is_active })
      .eq("id", body.id)
      .select("id,code,is_active")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, coupon: data });
  } catch (error) {
    return jsonError(error, "Could not update coupon.");
  }
}
