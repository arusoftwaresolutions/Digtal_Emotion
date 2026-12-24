import { NextRequest, NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/supabase/server";
import blueprints from "@/config/blueprints.json";
import { activePlan } from "@/lib/experience-policy";

export const runtime = "nodejs";

const DEFAULT_AI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

const MAX_PROMPT_LENGTH = 1800;
const MAX_IMAGE_BASE64_LENGTH = 7_000_000;

const allowedThemes = ["midnight", "sunshine", "rose", "forest"];

const allowedFields = ["opening", "message", "reveal", "closing"] as const;

type ContentField = (typeof allowedFields)[number];

type OutputLanguage = "auto" | "en" | "am" | "ti";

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

function getLanguage(value: unknown): string {
  const language = cleanText(value, 10, "auto").toLowerCase();

  const languages: Record<OutputLanguage, string> = {
    auto: "the same language used by the creator in their prompt",
    en: "English",
    am: "natural, fluent Amharic (አማርኛ)",
    ti: "natural, fluent Tigrinya (ትግርኛ)",
  };

  return languages[language as OutputLanguage] || languages.auto;
}

function getOccasion(value: unknown) {
  const availableBlueprints = blueprints.occasions as Record<string, any>;

  const requested = cleanText(value, 50, "other");

  const occasion = Object.prototype.hasOwnProperty.call(
    availableBlueprints,
    requested,
  )
    ? requested
    : "other";

  return {
    occasion,
    blueprint: availableBlueprints[occasion] || availableBlueprints.other,
  };
}

function validateImage(value: unknown) {
  if (typeof value !== "string") return null;

  const match = value.match(
    /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/,
  );

  if (!match) return null;

  const mimeType = match[1];
  const data = match[2];

  if (!data || data.length > MAX_IMAGE_BASE64_LENGTH) {
    return null;
  }

  return {
    mimeType,
    data,
  };
}

async function callGemini(options: {
  systemPrompt: string;
  userParts: Array<
    | { text: string }
    | {
        inlineData: {
          mimeType: string;
          data: string;
        };
      }
  >;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || DEFAULT_AI_MODEL;

  if (!apiKey) {
    throw new Error("AI_NOT_CONFIGURED");
  }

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
            parts: [{ text: options.systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: options.userParts,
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
      throw new Error("AI_BUSY");
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error("AI_CONFIGURATION");
    }

    throw new Error("AI_PROVIDER_ERROR");
  }

  const result = await response.json();

  const generatedText = result.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || "")
    .join("")
    .trim();

  if (!generatedText) {
    console.error(
      "Gemini returned no text:",
      JSON.stringify(result.promptFeedback || {}),
    );

    throw new Error("AI_EMPTY_RESPONSE");
  }

  try {
    return extractJson(generatedText);
  } catch {
    console.error("Gemini returned invalid JSON.");
    throw new Error("AI_INVALID_RESPONSE");
  }
}

function getSystemPrompt(occasion: string, blueprint: any, language: string) {
  return `
You are the creative storytelling assistant for Yelebe (የልቤ).

Yelebe creates emotionally meaningful, interactive mini-websites
that people share with someone special.

Your job is to write personal, natural, emotionally expressive
content for a complete mini-website.

IMPORTANT RULES:

1. The occasion is "${occasion}".
2. Write in ${language}.
3. The creator's prompt may be written in English, Amharic,
   Tigrinya, or a mixture of these languages.
4. Understand the creator's prompt regardless of the language
   they used.
5. Follow the supplied occasion blueprint.
6. Make the writing feel personal, sincere, and human.
7. Avoid generic phrases, repetitive wording, and artificial-sounding language.
8. Do not invent personal facts that the creator has not provided.
9. The opening should capture attention and introduce the feeling.
10. The message should be the main emotional expression.
11. The reveal should contain a meaningful hidden surprise,
    additional thought, or emotional moment.
12. The closing should leave a memorable final impression.
13. Keep the content appropriate for the selected occasion.
14. Use natural language rather than literal word-for-word translations.
15. Keep each section distinct. Do not repeat the same message in every section.
16. Do not include explanations or commentary outside the requested content.

OCCASION BLUEPRINT:
${JSON.stringify(blueprint)}
`;
}

function validateGeneratedContent(parsed: any, blueprint: any) {
  const fallbackTheme = allowedThemes.includes(blueprint?.theme)
    ? blueprint.theme
    : "rose";

  return {
    opening: cleanText(parsed?.opening, 120, ""),
    message: cleanText(parsed?.message, 3000, ""),
    reveal: cleanText(parsed?.reveal, 1200, ""),
    closing: cleanText(parsed?.closing, 240, ""),
    from: cleanText(parsed?.from, 80, ""),
    to: cleanText(parsed?.to, 80, ""),
    theme: allowedThemes.includes(parsed?.theme) ? parsed.theme : fallbackTheme,
    effects: {
      floatingPhotos: parsed?.floatingPhotos !== false,
      confetti: parsed?.confetti !== false,
    },
  };
}

function errorResponse(error: unknown) {
  if (error instanceof Error && error.name === "AbortError") {
    return NextResponse.json(
      { error: "AI generation took too long. Please try again." },
      { status: 504 },
    );
  }

  const code = error instanceof Error ? error.message : "";

  if (code === "AI_NOT_CONFIGURED") {
    return NextResponse.json(
      {
        error:
          "AI generation is not configured yet. Add GEMINI_API_KEY to your server environment.",
        code,
      },
      { status: 503 },
    );
  }

  if (code === "AI_BUSY") {
    return NextResponse.json(
      {
        error: "The AI service is temporarily busy. Please try again shortly.",
      },
      { status: 429 },
    );
  }

  if (code === "AI_CONFIGURATION") {
    return NextResponse.json(
      {
        error:
          "The AI service configuration is invalid. Please contact support.",
      },
      { status: 503 },
    );
  }

  if (code === "AI_EMPTY_RESPONSE" || code === "AI_INVALID_RESPONSE") {
    return NextResponse.json(
      {
        error: "The AI could not create a usable response. Please try again.",
      },
      { status: 502 },
    );
  }

  console.error("AI generation route error:", error);

  return NextResponse.json(
    {
      error:
        "The AI service could not generate your content. Please try again.",
    },
    { status: 502 },
  );
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser(req);

    if (activePlan(user.profile) !== "premium") {
      return NextResponse.json(
        {
          error: "AI-assisted creation is a Premium feature.",
        },
        { status: 403 },
      );
    }

    const body = await req.json();

    const action = cleanText(body?.action, 20, "all");
    const prompt = cleanText(body?.prompt, MAX_PROMPT_LENGTH);
    const language = getLanguage(body?.outputLanguage || body?.language);

    const { occasion, blueprint } = getOccasion(body?.occasion);

    if (!prompt) {
      return NextResponse.json(
        {
          error: "Describe the feeling you want to express.",
        },
        { status: 400 },
      );
    }

    // Generate the complete set of six occasion-specific interactive feelings in one AI request.
    if (action === "feelings") {
      const systemPrompt = `
You are Yelebe's creative assistant. Generate exactly six interactive feelings for a mini-website.
The selected occasion is "${occasion}". Every emoji, title, and message must clearly fit this occasion.
Do not default to romantic hearts or love language unless the occasion is Love or Proposal.
Use varied, meaningful emojis; short natural titles; and concise personal messages (maximum 300 characters each).
All six items must feel like one coherent set, but must not repeat one another.
Write in ${language}. Do not invent personal facts. Return valid JSON only.
Return exactly: {"feelingMessages":[{"emoji":"✨","label":"Title","message":"Short reveal message"}, ... exactly six items]}
Occasion blueprint: ${JSON.stringify(blueprint)}
`;
      const parsed = await callGemini({
        systemPrompt,
        userParts: [
          {
            text: `Creator's overall prompt (apply this same prompt to all six feelings):
${prompt}

Existing experience context:
${JSON.stringify(body?.currentContent || {})}

Create all six feelings as one set for ${occasion}.`,
          },
        ],
      });
      const items = Array.isArray(parsed?.feelingMessages)
        ? parsed.feelingMessages.slice(0, 6)
        : [];
      if (
        items.length !== 6 ||
        items.some(
          (item: any) =>
            !cleanText(item?.emoji, 8) ||
            !cleanText(item?.label, 32) ||
            !cleanText(item?.message, 300),
        )
      ) {
        throw new Error("AI_INVALID_RESPONSE");
      }
      return NextResponse.json({
        action: "feelings",
        feelingMessages: items.map((item: any) => ({
          emoji: cleanText(item.emoji, 8),
          label: cleanText(item.label, 32),
          message: cleanText(item.message, 300),
        })),
      });
    }

    // Replace exactly one selected feeling; never regenerate the other five.
    if (action === "feeling") {
      const currentFeeling = body?.currentFeeling || {};
      const instruction = cleanText(body?.feelingInstruction, 500);
      if (!instruction || !cleanText(currentFeeling?.id, 80)) {
        return NextResponse.json(
          { error: "Describe how you want this feeling changed." },
          { status: 400 },
        );
      }
      const systemPrompt = `
You are Yelebe's creative assistant. Rewrite exactly ONE interactive feeling for the selected occasion: "${occasion}".
The emoji, title, and message must fit this occasion, not a generic romantic theme. Write in ${language}.
Follow the creator's change instruction. Return only one replacement feeling as valid JSON with exactly emoji, label, and message.
Keep emoji concise (1-3 emoji where possible), label under 32 characters, message under 300 characters. Do not invent personal facts.
Occasion blueprint: ${JSON.stringify(blueprint)}
`;
      const parsed = await callGemini({
        systemPrompt,
        userParts: [
          {
            text: `Overall experience prompt:
${prompt}

Current feeling to replace:
${JSON.stringify(currentFeeling)}

Creator's instruction for this feeling only:
${instruction}

Other feelings for context (do not modify or return them):
${JSON.stringify(body?.currentContent?.feelingMessages || [])}`,
          },
        ],
      });
      const feeling = {
        emoji: cleanText(parsed?.emoji, 8),
        label: cleanText(parsed?.label, 32),
        message: cleanText(parsed?.message, 300),
      };
      if (!feeling.emoji || !feeling.label || !feeling.message)
        throw new Error("AI_INVALID_RESPONSE");
      return NextResponse.json({ action: "feeling", feeling });
    }

    // Generate a single selected field without changing other fields.
    if (action === "field") {
      const field = cleanText(body?.field, 20) as ContentField;

      if (!allowedFields.includes(field)) {
        return NextResponse.json(
          { error: "Choose a valid message field." },
          { status: 400 },
        );
      }

      const systemPrompt = `
${getSystemPrompt(occasion, blueprint, language)}

You are generating ONLY the "${field}" section.

Do not generate or modify any other section.

The section must:
- Be appropriate for the selected occasion.
- Follow the creator's instructions.
- Be distinct from the other sections.
- Sound natural, personal, and emotionally meaningful.

Return exactly this JSON structure:

{
  "${field}": "Generated text for this section"
}
`;

      const parsed = await callGemini({
        systemPrompt,
        userParts: [
          {
            text: `
Creator's description:

${prompt}

Existing content for context:

${JSON.stringify(body?.currentContent || {})}

Generate only the "${field}" section.
`,
          },
        ],
      });

      const value = cleanText(
        parsed?.[field],
        field === "message" ? 3000 : field === "reveal" ? 1200 : 240,
      );

      if (!value) {
        return NextResponse.json(
          {
            error: "The AI could not generate this section. Please try again.",
          },
          { status: 502 },
        );
      }

      return NextResponse.json({
        action: "field",
        field,
        value,
      });
    }

    // Generate a caption using the actual uploaded photograph.
    if (action === "caption") {
      const image = validateImage(body?.image);

      if (!image) {
        return NextResponse.json(
          {
            error:
              "The photo could not be processed. Please try another image.",
          },
          { status: 400 },
        );
      }

      const systemPrompt = `
You are Yelebe's photo-caption writing assistant.

Analyze the actual photograph supplied by the creator.

Write one short, meaningful, natural caption that fits the image.

Rules:
- Describe only what is visibly supported by the photograph.
- Never invent names, relationships, locations, dates, or events.
- Do not assume personal facts about the people in the image.
- Avoid generic captions.
- Make the caption emotionally appropriate for the occasion.
- Keep it concise, preferably under 20 words.
- Write in ${language}.
- The creator's prompt may be in English, Amharic, or Tigrinya.
- Return only valid JSON.

Return exactly:

{
  "caption": "Your caption"
}
`;

      const parsed = await callGemini({
        systemPrompt,
        userParts: [
          {
            text: `
Occasion: ${occasion}

Creator's description and context:

${prompt}

Look at the actual photograph and write a caption based on what is visible.
`,
          },
          {
            inlineData: {
              mimeType: image.mimeType,
              data: image.data,
            },
          },
        ],
      });

      const caption = cleanText(parsed?.caption, 180);

      if (!caption) {
        return NextResponse.json(
          {
            error: "The AI could not create a photo caption. Please try again.",
          },
          { status: 502 },
        );
      }

      return NextResponse.json({
        action: "caption",
        caption,
      });
    }

    // Generate all four main content fields.
    if (action !== "all") {
      return NextResponse.json(
        { error: "Choose a valid AI generation action." },
        { status: 400 },
      );
    }

    const systemPrompt = `
${getSystemPrompt(occasion, blueprint, language)}

Create all four sections of the mini-website.

The four sections must form one coherent emotional experience,
but each section must have a different purpose.

Return a JSON object with exactly these fields:

{
  "opening": "Short emotional introduction",
  "message": "Main personal message",
  "reveal": "Hidden surprise or additional emotional message",
  "closing": "Memorable closing"
}
`;

    const parsed = await callGemini({
      systemPrompt,
      userParts: [
        {
          text: `
Create the mini-website content using this information:

${prompt}

Remember to follow the selected occasion and write in ${language}.
`,
        },
      ],
    });

    const content = validateGeneratedContent(parsed, blueprint);

    if (
      !content.opening ||
      !content.message ||
      !content.reveal ||
      !content.closing
    ) {
      return NextResponse.json(
        {
          error:
            "The AI response was incomplete. Please try generating the content again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      action: "all",
      content,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
