import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import { activePlan } from "@/lib/experience-policy";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  try {
    const u = await requireUser(req);
    if (activePlan(u.profile) !== "premium")
      return NextResponse.json(
        { error: "Photo uploads are a Premium feature." },
        { status: 403 },
      );
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File))
      return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024)
      return NextResponse.json(
        { error: "Use JPG, PNG, WEBP or GIF images up to 5 MB." },
        { status: 400 },
      );
    const db = supabaseAdmin();
    const { data: settings } = await db
      .from("platform_settings")
      .select("premium_photo_limit,premium_photo_max_bytes")
      .eq("id", true)
      .single();
    const { data: listed, error: listError } = await db.storage
      .from("experience-media")
      .list(u.id, { limit: 100 });
    if (listError) throw listError;
    if (
      (listed || []).filter((x) => x.name).length >=
      Number(settings?.premium_photo_limit || 12)
    )
      return NextResponse.json(
        { error: "You have reached your photo limit." },
        { status: 409 },
      );
    const ext = (
      {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "image/gif": "gif",
      } as Record<string, string>
    )[file.type];
    const path = `${u.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from("experience-media")
      .upload(path, await file.arrayBuffer(), {
        contentType: file.type,
        upsert: false,
      });
    if (error) throw error;
    const { data: signed, error: signedError } = await db.storage
      .from("experience-media")
      .createSignedUrl(path, 60 * 60 * 24 * 30);
    if (signedError) throw signedError;
    return NextResponse.json({
      photo: {
        id: crypto.randomUUID(),
        path,
        url: signed.signedUrl,
        caption: "A moment worth keeping",
        alt: file.name.replace(/\.[^.]+$/, "").slice(0, 180),
      },
    });
  } catch (e) {
    return jsonError(e, "Photo upload failed.");
  }
}
export async function DELETE(req: NextRequest) {
  try {
    const u = await requireUser(req);
    const { path } = await req.json();
    if (typeof path !== "string" || !path.startsWith(`${u.id}/`))
      return NextResponse.json(
        { error: "Invalid file path." },
        { status: 400 },
      );
    const { error } = await supabaseAdmin()
      .storage.from("experience-media")
      .remove([path]);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e, "Photo deletion failed.");
  }
}
