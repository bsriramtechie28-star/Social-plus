import { NextRequest, NextResponse } from "next/server";

type TranslateContentResponse = {
  translations: string[];
};

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
  kn: "Kannada",
  ml: "Malayalam",
  es: "Spanish",
  fr: "French",
};

export async function POST(request: NextRequest) {
  const body = await request.json();
  const requestedLanguage = String(body.language ?? "en").trim().toLowerCase();
  const texts = Array.isArray(body.texts)
    ? body.texts
        .map((value: unknown) => String(value ?? "").trim())
        .filter(Boolean)
        .slice(0, 80)
    : [];

  if (texts.length === 0 || requestedLanguage === "en") {
    return NextResponse.json<TranslateContentResponse>({ translations: texts });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json<TranslateContentResponse>({ translations: texts });
  }

  const responseLanguage = SUPPORTED_LANGUAGES[requestedLanguage] || SUPPORTED_LANGUAGES.en;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        max_tokens: 2200,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Translate each text item into ${responseLanguage}. Return a JSON object with this exact shape:
{
  "translations": ["translated text 1", "translated text 2"]
}

Rules:
- Keep the array in the same order and the same length.
- Do not add commentary or explanations.
- Keep URLs unchanged.
- Keep names, brands, place names, and other proper nouns unchanged when translation would feel unnatural.
- If a text is already in the target language, return it unchanged.
- For Hindi, Telugu, Tamil, Kannada, and Malayalam, use natural native script unless the text clearly should stay as a proper noun.`,
          },
          {
            role: "user",
            content: JSON.stringify({ translations: texts }),
          },
        ],
      }),
    });

    if (!response.ok) {
      return NextResponse.json<TranslateContentResponse>({ translations: texts });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim() || "";

    try {
      const parsed = JSON.parse(content) as Partial<TranslateContentResponse>;
      const translations = Array.isArray(parsed.translations)
        ? texts.map((text: string, index: number) => String(parsed.translations?.[index] ?? "").trim() || text)
        : texts;

      return NextResponse.json<TranslateContentResponse>({ translations });
    } catch {
      return NextResponse.json<TranslateContentResponse>({ translations: texts });
    }
  } catch {
    return NextResponse.json<TranslateContentResponse>({ translations: texts });
  }
}
