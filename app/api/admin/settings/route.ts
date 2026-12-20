import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";

type PaymentMethod = {
  name: string;
  instructions: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.instructions === "string"
  );
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const { data, error } = await supabaseAdmin()
      .from("platform_settings")
      .select("*")
      .eq("id", true)
      .single();

    if (error) throw error;

    return NextResponse.json({ settings: data });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin(req);

    const body: unknown = await req.json();

    if (!isRecord(body)) {
      return NextResponse.json(
        { error: "Invalid settings payload." },
        { status: 400 },
      );
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if ("monthly_price_etb" in body) {
      const price = Number(body.monthly_price_etb);

      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { error: "Invalid monthly price." },
          { status: 400 },
        );
      }

      patch.monthly_price_etb = price;
    }

    if ("yearly_price_etb" in body) {
      const price = Number(body.yearly_price_etb);

      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { error: "Invalid yearly price." },
          { status: 400 },
        );
      }

      patch.yearly_price_etb = price;
    }

    if ("payment_methods" in body) {
      const methods = body.payment_methods;

      if (
        !Array.isArray(methods) ||
        methods.length > 12 ||
        !methods.every(isPaymentMethod) ||
        methods.some(
          (method) =>
            !method.name.trim() ||
            !method.instructions.trim() ||
            method.name.length > 60 ||
            method.instructions.length > 500,
        )
      ) {
        return NextResponse.json(
          { error: "Invalid payment methods." },
          { status: 400 },
        );
      }

      patch.payment_methods = methods.map((method) => ({
        name: method.name.trim(),
        instructions: method.instructions.trim(),
      }));
    }

    if ("premium_photo_limit" in body) {
      const limit = body.premium_photo_limit;

      if (
        typeof limit !== "number" ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 12
      ) {
        return NextResponse.json(
          { error: "Premium photo limit must be between 1 and 12." },
          { status: 400 },
        );
      }

      patch.premium_photo_limit = limit;
    }

    if (Object.keys(patch).length === 1) {
      return NextResponse.json(
        { error: "No valid settings were provided." },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin()
      .from("platform_settings")
      .update(patch)
      .eq("id", true)
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ settings: data });
  } catch (error) {
    return jsonError(error);
  }
}
