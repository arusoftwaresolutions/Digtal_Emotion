import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { randomBytes } from "node:crypto";
import { activePlan } from "@/lib/experience-policy";
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const u = await requireUser(req);
    const { id } = await params;
    const db = supabaseAdmin();
    const { data: exp, error } = await db
      .from("experiences")
      .select("id,status,owner_id")
      .eq("id", id)
      .eq("owner_id", u.id)
      .maybeSingle();
    if (error) throw error;
    if (!exp || exp.status !== "draft")
      return NextResponse.json(
        { error: "Only your drafts can be published." },
        { status: 404 },
      );
    const plan = activePlan(u.profile);
    const now = new Date();
    const days = plan === "premium" ? 30 : 7;
    const expires = new Date(now.getTime() + days * 86400000);
    const slug = randomBytes(18).toString("base64url");
    const { error: updateError } = await db
      .from("experiences")
      .update({
        slug,
        status: "published",
        plan_at_publish: plan,
        published_at: now.toISOString(),
        expires_at: expires.toISOString(),
        updated_at: now.toISOString(),
      })
      .eq("id", id)
      .eq("owner_id", u.id)
      .eq("status", "draft");
    if (updateError) throw updateError;
    return NextResponse.json({
      url: `${process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin}/e/${slug}`,
      slug,
      expiresAt: expires.toISOString(),
      plan,
    });
  } catch (e) {
    return jsonError(e, "Publish failed");
  }
}
