import { NextRequest, NextResponse } from "next/server";
import { requireUser, supabaseAdmin, jsonError } from "@/lib/supabase/server";
import blueprints from "@/config/blueprints.json";
import { activePlan } from "@/lib/experience-policy";
export async function POST(req: NextRequest) {
  try {
    const u = await requireUser(req);
    if (activePlan(u.profile) !== "premium")
      return NextResponse.json(
        { error: "AI-assisted creation is a Premium feature." },
        { status: 403 },
      );
    if (!process.env.AI_API_KEY || !process.env.AI_API_BASE_URL)
      return NextResponse.json(
        { error: "AI generation is not configured." },
        { status: 503 },
      );
    const body = await req.json();
    const prompt = String(body.prompt || "")
      .trim()
      .slice(0, 1800);
    if (!prompt)
      return NextResponse.json(
        { error: "Describe the feeling you want to express." },
        { status: 400 },
      );
    const occasion = String(body.occasion || "other");
    const language = body.language === "am" ? "Amharic" : "English";
    const bp =
      (blueprints.occasions as any)[occasion] ||
      (blueprints.occasions as any).other;
    const response = await fetch(
      `${process.env.AI_API_BASE_URL!.replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          temperature: 0.8,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `Return JSON only with opening,message,reveal,closing,from,to,theme,floatingPhotos,confetti. Write naturally in ${language}. Blueprint ${JSON.stringify(bp)}.`,
            },
            { role: "user", content: prompt },
          ],
        }),
      },
    );
    if (!response.ok)
      return NextResponse.json(
        { error: "AI provider request failed." },
        { status: 502 },
      );
    const parsed = JSON.parse(
      (await response.json()).choices?.[0]?.message?.content || "{}",
    );
    return NextResponse.json({
      content: {
        opening: String(parsed.opening || "A little something for you").slice(
          0,
          120,
        ),
        message: String(parsed.message || "").slice(0, 3000),
        reveal: String(parsed.reveal || "").slice(0, 1200),
        closing: String(parsed.closing || "Made with love, on Yelebe.").slice(
          0,
          240,
        ),
        from: String(parsed.from || "Someone who cares").slice(0, 80),
        to: String(parsed.to || "Someone special").slice(0, 80),
        theme: ["midnight", "sunshine", "rose", "forest"].includes(parsed.theme)
          ? parsed.theme
          : bp.theme,
        effects: {
          floatingPhotos: parsed.floatingPhotos !== false,
          confetti: parsed.confetti !== false,
        },
      },
    });
  } catch (e) {
    return jsonError(e, "AI generation failed");
  }
}
