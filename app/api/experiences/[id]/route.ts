import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { experienceSchema } from "@/lib/validation";
import { activePlan, validateMediaOwnership } from "@/lib/experience-policy";
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const u = await requireUser(req);
    const { id } = await params;
    const parsed = experienceSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid experience content." },
        { status: 400 },
      );
    validateMediaOwnership(parsed.data.content, u.id, activePlan(u.profile));
    const db = supabaseAdmin();
    const { data: existing, error: readError } = await db
      .from("experiences")
      .select("status")
      .eq("id", id)
      .eq("owner_id", u.id)
      .maybeSingle();
    if (readError) throw readError;
    if (!existing || existing.status !== "draft")
      return NextResponse.json(
        { error: "Draft not found or cannot be edited." },
        { status: 404 },
      );
    const { error } = await db
      .from("experiences")
      .update({
        title: parsed.data.title,
        occasion: parsed.data.occasion,
        content: parsed.data.content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("owner_id", u.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Save failed");
  }
}
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const u = await requireUser(req);
    const { id } = await params;
    const db = supabaseAdmin();
    const { data, error } = await db
      .from("experiences")
      .select("content")
      .eq("id", id)
      .eq("owner_id", u.id)
      .maybeSingle();
    if (error) throw error;
    if (!data)
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    const paths = (data.content?.photos || [])
      .map((p: any) => p.path)
      .filter((p: string) => p.startsWith(`${u.id}/`));
    if (paths.length) await db.storage.from("experience-media").remove(paths);
    const { error: delError } = await db
      .from("experiences")
      .delete()
      .eq("id", id)
      .eq("owner_id", u.id);
    if (delError) throw delError;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Delete failed");
  }
}
