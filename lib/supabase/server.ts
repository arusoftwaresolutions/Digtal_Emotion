import "server-only";

import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

let admin: SupabaseClient | undefined;
let publicAuth: SupabaseClient | undefined;

export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase server environment is not configured.");
  }

  return (
    admin ??
    (admin = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }))
  );
}

export function supabasePublicAuth() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase public environment is not configured.");
  }

  return (
    publicAuth ??
    (publicAuth = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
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
  ) {
    throw new Error("FORBIDDEN");
  }

  return auth;
}

type AuthRateLimitAction = "signup" | "reset";

const RATE_LIMITS = {
  signup: {
    ip: {
      scope: "signup_ip",
      maxAttempts: 10,
      windowSeconds: 900,
      blockSeconds: 900,
    },
    email: {
      scope: "signup_email",
      maxAttempts: 3,
      windowSeconds: 3600,
      blockSeconds: 3600,
    },
  },
  reset: {
    ip: {
      scope: "reset_ip",
      maxAttempts: 10,
      windowSeconds: 3600,
      blockSeconds: 3600,
    },
    email: {
      scope: "reset_email",
      maxAttempts: 3,
      windowSeconds: 3600,
      blockSeconds: 3600,
    },
  },
} as const;

function getClientIp(req: NextRequest) {
  const realIp = req.headers.get("x-real-ip")?.trim();

  if (realIp) return realIp;

  const forwarded = req.headers.get("x-forwarded-for");

  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  return "unknown";
}

function hashRateLimitKey(scope: string, value: string) {
  const secret = process.env.AUTH_RATE_LIMIT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_RATE_LIMIT_SECRET is not configured correctly.");
  }

  return createHmac("sha256", secret).update(`${scope}:${value}`).digest("hex");
}

async function consumeRateLimit(
  scope: string,
  value: string,
  policy: {
    maxAttempts: number;
    windowSeconds: number;
    blockSeconds: number;
  },
) {
  const keyHash = hashRateLimitKey(scope, value);

  const { data, error } = await supabaseAdmin().rpc("consume_auth_rate_limit", {
    p_scope: scope,
    p_key_hash: keyHash,
    p_max_attempts: policy.maxAttempts,
    p_window_seconds: policy.windowSeconds,
    p_block_seconds: policy.blockSeconds,
  });

  if (error) {
    console.error("Auth rate-limit database error:", error.message);
    throw new Error("RATE_LIMIT_SERVICE_UNAVAILABLE");
  }

  const result = data?.[0];

  if (!result) {
    throw new Error("RATE_LIMIT_SERVICE_UNAVAILABLE");
  }

  return {
    allowed: Boolean(result.allowed),
    retryAfter: Number(result.retry_after_seconds || 0),
  };
}

export async function enforceAuthRateLimit(
  req: NextRequest,
  action: AuthRateLimitAction,
  email: string,
) {
  const limits = RATE_LIMITS[action];
  const normalizedEmail = email.trim().toLowerCase();
  const ip = getClientIp(req);

  const ipResult = await consumeRateLimit(limits.ip.scope, ip, limits.ip);

  if (!ipResult.allowed) {
    return {
      allowed: false,
      retryAfter: ipResult.retryAfter,
    };
  }

  const emailResult = await consumeRateLimit(
    limits.email.scope,
    normalizedEmail,
    limits.email,
  );

  if (!emailResult.allowed) {
    return {
      allowed: false,
      retryAfter: emailResult.retryAfter,
    };
  }

  return {
    allowed: true,
    retryAfter: 0,
  };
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
          : message === "RATE_LIMIT_SERVICE_UNAVAILABLE"
            ? 503
            : 400;

  return Response.json({ error: message }, { status });
}
