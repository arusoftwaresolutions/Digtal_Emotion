import { NextRequest, NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/supabase/server";
import blueprints from "@/config/blueprints.json";
import { activePlan } from "@/lib/experience-policy";

export const runtime = "nodejs";

const DEFAULT_AI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const MAX_PROMPT_LENGTH = 1800;
const allowedThemes = ["midnight", "sunshine", "rose", "forest"];

function cleanText(value: unknown, maxLength: number, fallback = "") {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLength);
}

function extractJson(content: string) {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned);
}

export async function POST(req: NextRequest) {
  try {
    // Authenticate the creator.
    const user = await requireUser(req);

    // AI-assisted creation is Premium-only.
    if (activePlan(user.profile) !== "premium") {
      return NextResponse.json(
        {
          error: "AI-assisted creation is a Premium feature.",
        },
        { status: 403 },
      );
    }

    const body = await req.json();

    const prompt = cleanText(body?.prompt, MAX_PROMPT_LENGTH);

    if (!prompt) {
      return NextResponse.json(
        {
          error: "Describe the feeling you want to express.",
        },
        { status: 400 },
      );
    }

    // Validate the occasion against available blueprints.
    const availableBlueprints = blueprints.occasions as Record<string, any>;

    const requestedOccasion = cleanText(body?.occasion, 50, "other");

    const occasion = Object.prototype.hasOwnProperty.call(
      availableBlueprints,
      requestedOccasion,
    )
      ? requestedOccasion
      : "other";

    const blueprint =
      availableBlueprints[occasion] || availableBlueprints.other;

    const language = body?.language === "am" ? "Amharic" : "English";

    // Gemini configuration.
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || DEFAULT_AI_MODEL;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "AI generation is not configured yet. Add GEMINI_API_KEY to your server environment.",
          code: "AI_NOT_CONFIGURED",
        },
        { status: 503 },
      );
    }

    const systemPrompt = `
You are the creative storytelling assistant for Yelebe (የልቤ).

Yelebe creates emotionally meaningful, interactive mini-websites
that people share with someone special.

Your job is to write personal, natural, emotionally expressive
content for a complete mini-website.

IMPORTANT RULES:

1. The occasion is "${occasion}".
2. Write naturally and fluently in ${language}.
3. Follow the supplied occasion blueprint.
4. Make the writing feel personal, sincere, and human.
5. Avoid generic phrases, repetitive wording, and artificial-sounding language.
6. Do not invent personal facts that the creator has not provided.
7. The opening should capture attention and introduce the feeling.
8. The message should be the main emotional expression.
9. The reveal should contain a meaningful hidden surprise,
   additional thought, or emotional moment.
10. The closing should leave a memorable final impression.
11. Keep the content appropriate for the selected occasion.
12. For Amharic, use natural Amharic writing rather than
    translating English expressions word for word.
13. Do not include explanations or commentary outside the requested content.
14. Keep each section distinct. Do not repeat the same message in every section.

OCCASION BLUEPRINT:
${JSON.stringify(blueprint)}

Return a JSON object with exactly these fields:

{
  "opening": "Short emotional introduction",
  "message": "Main personal message",
  "reveal": "Hidden surprise or additional emotional message",
  "closing": "Memorable closing",
  "from": "Sender name if supplied, otherwise empty string",
  "to": "Recipient name if supplied, otherwise empty string",
  "theme": "rose, sunshine, forest, or midnight",
  "floatingPhotos": true,
  "confetti": true
}
`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 30000);

    let response: Response;

    try {
      response = await fetch(
        `${GEMINI_API_URL}/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `
Create the mini-website content using this information:

${prompt}

Remember to follow the selected occasion and write in ${language}.
`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.8,
              responseMimeType: "application/json",
              maxOutputTokens: 4096,
            },
          }),
        },
      );
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const providerError = await response.text();

      console.error(
        "Gemini API error:",
        response.status,
        providerError.slice(0, 1000),
      );

      if (response.status === 429) {
        return NextResponse.json(
          {
            error:
              "The AI service is temporarily busy. Please try again shortly.",
          },
          { status: 429 },
        );
      }

      if (response.status === 401 || response.status === 403) {
        return NextResponse.json(
          {
            error:
              "The AI service configuration is invalid. Please contact support.",
          },
          { status: 503 },
        );
      }

      return NextResponse.json(
        {
          error:
            "The AI service could not generate your content. Please try again.",
        },
        { status: 502 },
      );
    }

    const result = await response.json();

    const candidate = result.candidates?.[0];

    const generatedText = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (!generatedText) {
      console.error(
        "Gemini returned no text:",
        JSON.stringify(result.promptFeedback || {}),
      );

      return NextResponse.json(
        {
          error:
            "The AI could not generate this content. Try changing your description.",
        },
        { status: 502 },
      );
    }

    let parsed: any;

    try {
      parsed = extractJson(generatedText);
    } catch {
      console.error("Gemini returned invalid JSON.");

      return NextResponse.json(
        {
          error: "The AI generated an invalid response. Please try again.",
        },
        { status: 502 },
      );
    }

    const fallbackTheme = allowedThemes.includes(blueprint?.theme)
      ? blueprint.theme
      : "rose";

    const theme = allowedThemes.includes(parsed.theme)
      ? parsed.theme
      : fallbackTheme;

    return NextResponse.json({
      content: {
        opening: cleanText(parsed.opening, 120, "A little something for you"),

        message: cleanText(parsed.message, 3000, ""),

        reveal: cleanText(parsed.reveal, 1200, ""),

        closing: cleanText(parsed.closing, 240, "Made with love, on Yelebe."),

        from: cleanText(parsed.from, 80, "Someone who cares"),

        to: cleanText(parsed.to, 80, "Someone special"),

        theme,

        effects: {
          floatingPhotos: parsed.floatingPhotos !== false,
          confetti: parsed.confetti !== false,
        },
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        {
          error: "AI generation took too long. Please try again.",
        },
        { status: 504 },
      );
    }

    console.error("AI generation route error:", error);

    return jsonError(error, "AI generation failed");
  }
}
