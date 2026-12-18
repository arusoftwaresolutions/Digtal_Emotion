import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
export async function POST(req: NextRequest) {
  try {
    const { slug, reason, details } = await req.json();
    const clean = String(reason || "")
      .trim()
      .slice(0, 80);
    if (!/^[A-Za-z0-9_-]{20,40}$/.test(String(slug || "")) || !clean)
      return NextResponse.json({ error: "Select a reason." }, { status: 400 });
    const db = supabaseAdmin();
    const { data: exp } = await db
      .from("experiences")
      .select("id")
      .eq("slug", slug)
      .eq("status", "published")
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (!exp)
      return NextResponse.json(
        { error: "Experience not found." },
        { status: 404 },
      );
    const { error } = await db
      .from("reports")
      .insert({
        slug,
        reason: clean,
        details: String(details || "").slice(0, 1000),
      });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Report failed." },
      { status: 400 },
    );
  }
}
