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

    const password = typeof body.password === "string" ? body.password : "";

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const plan = typeof body.plan === "string" ? body.plan : "";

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

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters." },
        { status: 400 },
      );
    }

    if (!name || name.length > 80) {
      return NextResponse.json(
        { error: "Please enter a valid name." },
        { status: 400 },
      );
    }

    if (
      plan !== "free" &&
      plan !== "premium_monthly" &&
      plan !== "premium_yearly"
    ) {
      return NextResponse.json(
        { error: "Please select a valid plan." },
        { status: 400 },
      );
    }

    if (!captchaToken) {
      return NextResponse.json(
        { error: "Please complete the security verification." },
        { status: 400 },
      );
    }

    const limit = await enforceAuthRateLimit(req, "signup", email);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: "Too many registration attempts. Please try again later.",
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

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
          selected_plan: plan,
        },
        emailRedirectTo: `${new URL(req.url).origin}/login`,
        captchaToken,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      userCreated: Boolean(data.user),
      message:
        "Account created. Check your email and verify your address before signing in.",
    });
  } catch (error) {
    console.error("Signup API error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Registration failed.",
      },
      { status: 503 },
    );
  }
}
