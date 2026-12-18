import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("experiences")
    .select("id,content")
    .eq("status", "published")
    .lte("expires_at", new Date().toISOString())
    .limit(100);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  for (const exp of data || []) {
    const paths = (exp.content?.photos || [])
      .map((p: any) => p.path)
      .filter((p: string) => typeof p === "string" && /^[0-9a-f-]+\//i.test(p));
    if (paths.length) await db.storage.from("experience-media").remove(paths);
    await db.from("experiences").update({ status: "expired" }).eq("id", exp.id);
  }
  const { data: expiredProfiles } = await db
    .from("profiles")
    .update({
      plan: "free",
      premium_started_at: null,
      premium_until: null,
      updated_at: new Date().toISOString(),
    })
    .eq("plan", "premium")
    .lte("premium_until", new Date().toISOString())
    .select("id");
  return NextResponse.json({
    expired: data?.length || 0,
    subscriptionsExpired: expiredProfiles?.length || 0,
  });
}
