import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
let admin: SupabaseClient | undefined;
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new Error("Supabase server environment is not configured.");
  return (
    admin ??
    (admin = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    }))
  );
}
export async function requireUser(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("AUTH_REQUIRED");
  const { data, error } = await supabaseAdmin().auth.getUser(token);
  if (error || !data.user) throw new Error("AUTH_REQUIRED");
  const { data: profile } = await supabaseAdmin()
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile?.disabled) throw new Error("ACCOUNT_DISABLED");
  return {
    id: data.user.id,
    email: data.user.email || "",
    user: data.user,
    profile,
  };
}
export async function requireAdmin(req: NextRequest) {
  const auth = await requireUser(req);
  const allow = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  if (
    auth.profile?.role !== "admin" &&
    !allow.includes(auth.email.toLowerCase())
  )
    throw new Error("FORBIDDEN");
  return auth;
}
export function jsonError(error: unknown, fallback = "Request failed") {
  const message = error instanceof Error ? error.message : fallback;
  const status =
    message === "AUTH_REQUIRED"
      ? 401
      : message === "FORBIDDEN"
        ? 403
        : message === "ACCOUNT_DISABLED"
          ? 403
          : 400;
  return Response.json({ error: message }, { status });
}
