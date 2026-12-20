import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin()
      .from("platform_settings")
      .select("monthly_price_etb,yearly_price_etb,payment_methods")
      .eq("id", true)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Payment settings are not configured." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { settings: data },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load payment settings." },
      { status: 500 },
    );
  }
}
