import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
export async function POST(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const body = await req.json();
    const plan =
      body.plan === "premium_yearly" ? "premium_yearly" : "premium_monthly";
    const reference = String(body.reference || "")
        .trim()
        .slice(0, 100),
      payerName = String(body.payerName || "")
        .trim()
        .slice(0, 80);
    if (!reference || !payerName)
      return NextResponse.json(
        { error: "Enter the payment reference and payer name." },
        { status: 400 },
      );
    const db = supabaseAdmin();
    const { data: pending } = await db
      .from("payment_requests")
      .select("id")
      .eq("user_id", u.id)
      .eq("status", "pending")
      .maybeSingle();
    if (pending)
      return NextResponse.json(
        { error: "You already have a payment request awaiting review." },
        { status: 409 },
      );
    const { data, error } = await db
      .from("payment_requests")
      .insert({
        user_id: u.id,
        email: u.email,
        requested_plan: plan,
        payer_name: payerName,
        payment_reference: reference,
      })
      .select("id")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: data.id });
  } catch (e) {
    return jsonError(e, "Could not submit request.");
  }
}
