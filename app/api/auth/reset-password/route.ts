import { NextRequest, NextResponse } from "next/server";
import {
  enforceAuthRateLimit,
  supabasePublicAuth,
} from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const captchaToken =
      typeof body.captchaToken === "string" ? body.captchaToken : "";

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    if (!captchaToken) {
      return NextResponse.json(
        { error: "Please complete the security verification." },
        { status: 400 },
      );
    }

    const limit = await enforceAuthRateLimit(req, "reset", email);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: "Too many password reset requests. Please try again later.",
          retryAfter: limit.retryAfter,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limit.retryAfter),
          },
        },
      );
    }

    const supabase = supabasePublicAuth();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${new URL(req.url).origin}/login`,
      captchaToken,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message:
        "If an account exists for this email, a password reset email will be sent.",
    });
  } catch (error) {
    console.error("Password reset API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Password reset request failed.",
      },
      { status: 503 },
    );
  }
}
