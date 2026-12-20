import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { experienceSchema } from "@/lib/validation";
import { activePlan, validateMediaOwnership } from "@/lib/experience-policy";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const user = await requireUser(req);

    const { data, error } = await supabaseAdmin()
      .from("experiences")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    return NextResponse.json({
      experiences: (data || []).map((experience) => ({
        ...experience,
        ownerId: experience.owner_id,
        createdAt: experience.created_at,
        expiresAt: experience.expires_at,
        planAtPublish: experience.plan_at_publish,
      })),
    });
  } catch (error) {
    return jsonError(error, "Could not load experiences.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);

    const body = await req.json().catch(() => null);
    const parsed = experienceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check the experience details.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    // Determine the user's currently valid subscription.
    const plan = activePlan(user.profile);

    // Enforce media ownership and plan restrictions on the server.
    // Free users cannot attach personal uploaded photos or music.
    // Premium users can only attach media belonging to their account.
    validateMediaOwnership(parsed.data.content, user.id, plan);

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("experiences")
      .insert({
        owner_id: user.id,
        title: parsed.data.title,
        occasion: parsed.data.occasion,
        content: parsed.data.content,
        status: "draft",
      })
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json(
      {
        experience: {
          ...data,
          ownerId: data.owner_id,
          createdAt: data.created_at,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error, "Could not create draft.");
  }
}
