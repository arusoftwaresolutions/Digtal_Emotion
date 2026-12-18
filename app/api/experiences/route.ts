import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { experienceSchema } from "@/lib/validation";
import { activePlan, validateMediaOwnership } from "@/lib/experience-policy";
export async function GET(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const { data, error } = await supabaseAdmin()
      .from("experiences")
      .select("*")
      .eq("owner_id", u.id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({
      experiences: (data || []).map((x) => ({
        ...x,
        ownerId: x.owner_id,
        createdAt: x.created_at,
        expiresAt: x.expires_at,
        planAtPublish: x.plan_at_publish,
      })),
    });
  } catch (e) {
    return jsonError(e);
  }
}
export async function POST(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const parsed = experienceSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        {
          error: "Please check the experience details.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    const plan = activePlan(u.profile);
    validateMediaOwnership(parsed.data.content, u.id, plan);
    const { data, error } = await supabaseAdmin()
      .from("experiences")
      .insert({
        owner_id: u.id,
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
  } catch (e) {
    return jsonError(e, "Could not create draft");
  }
}
