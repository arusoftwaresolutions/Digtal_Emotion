import { NextRequest, NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/supabase/server";
import blueprints from "@/config/blueprints.json";
import { activePlan } from "@/lib/experience-policy";

const DEFAULT_AI_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_AI_MODEL = "llama-3.3-70b-versatile";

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

    // AI-assisted creation remains a Premium feature.
    if (activePlan(user.profile) !== "premium") {
      return NextResponse.json(
        {
          error: "AI-assisted creation is a Premium feature.",
        },
        { status: 403 },
      );
    }

    const body = await req.json();

    const prompt = cleanText(body.prompt, MAX_PROMPT_LENGTH);

    if (!prompt) {
      return NextResponse.json(
        {
          error: "Describe the feeling you want to express.",
        },
        { status: 400 },
      );
    }

    // Validate occasion against available blueprints.
    const availableBlueprints = blueprints.occasions as Record<string, any>;

    const requestedOccasion = cleanText(body.occasion, 50, "other");

    const occasion = Object.prototype.hasOwnProperty.call(
      availableBlueprints,
      requestedOccasion,
    )
      ? requestedOccasion
      : "other";

    const blueprint =
      availableBlueprints[occasion] || availableBlueprints.other;

    const language = body.language === "am" ? "Amharic" : "English";

    /*
     * Provider configuration:
     *
     * Groq is the default OpenAI-compatible provider.
     * You can configure its free-tier API key later.
     *
     * You can also switch providers using AI_API_BASE_URL
     * and AI_MODEL without changing this route.
     */
    const apiKey = process.env.AI_API_KEY || process.env.GROQ_API_KEY;

    const baseUrl = (
      process.env.AI_API_BASE_URL || DEFAULT_AI_BASE_URL
    ).replace(/\/+$/, "");

    const model = process.env.AI_MODEL || DEFAULT_AI_MODEL;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "AI generation is not configured yet. Add your AI provider API key to the server environment.",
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

OCCASION BLUEPRINT:
${JSON.stringify(blueprint)}

Return only valid JSON with exactly these fields:

{
  "opening": "Short emotional introduction",
  "message": "Main personal message",
  "reveal": "Hidden surprise or additional emotional message",
  "closing": "Memorable closing",
  "from": "Sender name if supplied",
  "to": "Recipient name if supplied",
  "theme": "rose, sunshine, forest, or midnight",
  "floatingPhotos": true,
  "confetti": true
}

Do not include Markdown, explanations, or text outside the JSON.
`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 30000);

    let response: Response;

    try {
      response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.8,
          response_format: {
            type: "json_object",
          },
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: `
Create the mini-website content using this information:

${prompt}

Remember to follow the selected occasion and write in ${language}.
`,
            },
          ],
        }),
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const providerError = await response.text();

      console.error(
        "AI provider error:",
        response.status,
        providerError.slice(0, 1000),
      );

      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "The AI service is temporarily busy. Please try again shortly."
              : "The AI service could not generate your content. Please try again.",
        },
        { status: 502 },
      );
    }

    const result = await response.json();

    const generatedText = result.choices?.[0]?.message?.content;

    if (typeof generatedText !== "string" || !generatedText.trim()) {
      return NextResponse.json(
        {
          error: "The AI provider returned an empty response.",
        },
        { status: 502 },
      );
    }

    let parsed: any;

    try {
      parsed = extractJson(generatedText);
    } catch {
      console.error("AI returned invalid JSON.");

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
    console.error("AI generation route error:", error);

    return jsonError(error, "AI generation failed");
  }
}
