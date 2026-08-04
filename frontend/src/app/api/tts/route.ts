import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type SpeechPurpose =
  | "default"
  | "announcement"
  | "listening"
  | "confirmation"
  | "summary";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
  kn: "Kannada",
  ml: "Malayalam",
  es: "Spanish",
  fr: "French",
};

function normalizeSpeechText(value: unknown) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 3400);
}

function buildVoiceInstructions(languageCode: string, purpose: SpeechPurpose) {
  const languageName = LANGUAGE_NAMES[languageCode] || LANGUAGE_NAMES.en;
  const baseStyle = `Speak the provided text exactly as written in ${languageName}. Keep pronunciation natural for ${languageName}. Sound like a warm, polished futuristic robot companion: calm, friendly, lightly cinematic, never creepy, never harsh, never overly dramatic.`;

  switch (purpose) {
    case "announcement":
      return `${baseStyle} Keep it very short, confident, and clean, like a premium interface confirmation.`;
    case "listening":
      return `${baseStyle} Sound attentive and supportive, like a helpful assistant who is ready to listen.`;
    case "confirmation":
      return `${baseStyle} Ask the question gently and clearly, with a reassuring tone.`;
    case "summary":
      return `${baseStyle} Deliver it like a concise professional summary for a friend. Make it smooth, easy to follow, and pleasantly conversational.`;
    default:
      return `${baseStyle} Keep the delivery natural, conversational, and easy to trust.`;
  }
}

function getPreferredVoices(languageCode: string) {
  if (languageCode === "en") {
    return ["ash", "onyx"];
  }

  return ["ash", "onyx"];
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const text = normalizeSpeechText(body.text);
  const languageCode = String(body.language ?? "en").trim().toLowerCase();
  const purpose = String(body.purpose ?? "default").trim().toLowerCase() as SpeechPurpose;

  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OpenAI API key" }, { status: 500 });
  }

  const instructions = buildVoiceInstructions(languageCode, purpose);
  let lastError = "";

  for (const voice of getPreferredVoices(languageCode)) {
    try {
      const response = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini-tts",
          voice,
          input: text,
          response_format: "wav",
          instructions,
        }),
      });

      if (!response.ok) {
        lastError = await response.text();
        continue;
      }

      const audioBuffer = await response.arrayBuffer();
      return new NextResponse(audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Cache-Control": "no-store, max-age=0",
          "X-SocialPlus-TTS-Voice": voice,
        },
      });
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown TTS error";
    }
  }

  console.error("TTS request failed:", lastError);
  return NextResponse.json({ error: "Unable to generate speech" }, { status: 502 });
}
