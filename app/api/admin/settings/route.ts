import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from("platform_settings")
      .select("*")
      .eq("id", true)
      .single();
    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (e) {
    return jsonError(e);
  }
}
export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin(req);
    const b = await req.json();
    const patch: any = { updated_at: new Date().toISOString() };
    if (
      Number.isFinite(Number(b.monthly_price_etb)) &&
      Number(b.monthly_price_etb) >= 0
    )
      patch.monthly_price_etb = Number(b.monthly_price_etb);
    if (
      Number.isFinite(Number(b.yearly_price_etb)) &&
      Number(b.yearly_price_etb) >= 0
    )
      patch.yearly_price_etb = Number(b.yearly_price_etb);
    if (
      Array.isArray(b.payment_methods) &&
      b.payment_methods.length <= 12 &&
      b.payment_methods.every(
        (x: any) =>
          typeof x.name === "string" && typeof x.instructions === "string",
      )
    )
      patch.payment_methods = b.payment_methods.map((x: any) => ({
        name: x.name.slice(0, 60),
        instructions: x.instructions.slice(0, 500),
      }));
    if (
      Number.isInteger(b.premium_photo_limit) &&
      b.premium_photo_limit >= 1 &&
      b.premium_photo_limit <= 12
    )
      patch.premium_photo_limit = b.premium_photo_limit;
    const { data, error } = await supabaseAdmin()
      .from("platform_settings")
      .update(patch)
      .eq("id", true)
      .select("*")
      .single();
    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (e) {
    return jsonError(e);
  }
}
