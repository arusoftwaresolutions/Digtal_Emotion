import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import {
  activePlan,
  validateLifetimeDays,
  validateMediaOwnership,
} from "@/lib/experience-policy";

export const runtime = "nodejs";

type PublishRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, { params }: PublishRouteContext) {
  try {
    const user = await requireUser(req);
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Experience ID is required." },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);

    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid publication details." },
        { status: 400 },
      );
    }

    // Determine the creator's actual current subscription.
    const plan = activePlan(user.profile);

    // Enforce the maximum lifetime for the current plan.
    const days = validateLifetimeDays(body.expiryDays, plan);

    const db = supabaseAdmin();

    // Retrieve only a draft belonging to the authenticated creator.
    // Include content so media can be revalidated before publication.
    const { data: experience, error: readError } = await db
      .from("experiences")
      .select("id,status,owner_id,content")
      .eq("id", id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (readError) throw readError;

    if (!experience || experience.status !== "draft") {
      return NextResponse.json(
        { error: "Only your drafts can be published." },
        { status: 404 },
      );
    }

    // Revalidate all attached media at publication time.
    // This prevents publishing content that violates current
    // subscription or media ownership restrictions.
    validateMediaOwnership(experience.content, user.id, plan);

    const now = new Date();

    const expires = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    // Generate an unpredictable public URL identifier.
    const slug = randomBytes(18).toString("base64url");

    // Conditional update prevents publishing the same draft twice.
    const { data: updated, error: updateError } = await db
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
      .eq("owner_id", user.id)
      .eq("status", "draft")
      .select("id")
      .maybeSingle();

    if (updateError) throw updateError;

    if (!updated) {
      return NextResponse.json(
        {
          error:
            "This experience could not be published. It may already have been published.",
        },
        { status: 409 },
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

    return NextResponse.json({
      url: `${baseUrl.replace(/\/+$/, "")}/e/${slug}`,
      slug,
      expiresAt: expires.toISOString(),
      expiryDays: days,
      plan,
    });
  } catch (error) {
    return jsonError(error, "Publish failed.");
  }
}
