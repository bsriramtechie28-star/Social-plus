import { NextRequest, NextResponse } from "next/server";

type AIResearchResponse = {
  greeting: string;
  answer: string;
  resourceBriefs: { title: string; why: string; url: string; type: string }[];
  videoSuggestions: { title: string; why: string; youtubeQuery: string }[];
  nextSteps: { label: string; query: string; reason: string }[];
};

const EMPTY_RESPONSE: AIResearchResponse = {
  greeting: "",
  answer: "",
  resourceBriefs: [],
  videoSuggestions: [],
  nextSteps: [],
};

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  es: "Spanish",
  te: "Telugu",
  ta: "Tamil",
  kn: "Kannada",
  ml: "Malayalam",
  fr: "French",
};
  
function normalizeQuery(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isCasualGreetingQuery(query: string) {
  const normalized = normalizeQuery(query);
  return [
    "hi",
    "hello",
    "hey",
    "hii",
    "heyy",
    "yo",
    "sup",
    "whats up",
    "what s up",
    "hola",
    "bonjour",
    "namaste",
  ].includes(normalized);
}

function buildCasualGreetingResponse(
  query: string,
  languageCode: string,
): AIResearchResponse {
  const cleanQuery = query.trim() || "hi";

  switch (languageCode) {
    case "hi":
      return {
        greeting: `अरे, आप सच में "${cleanQuery}" खोज रहे हैं? ठीक है, चलते हैं.`,
        answer: `"${cleanQuery}" बस किसी को हैलो कहने का छोटा, आसान और दोस्ताना तरीका है. यह कैज़ुअल है, हल्का है, और बातचीत शुरू करने के लिए बिल्कुल सही है. कभी-कभी सबसे simple शब्द ही सबसे काम के होते हैं.`,
        resourceBriefs: [],
        videoSuggestions: [],
        nextSteps: [
          {
            label: "बेहतर greetings",
            query: "different ways to say hi",
            reason: "अगर आप शुरुआत बेहतर करना चाहते हैं, तो यह अगला आसान कदम है.",
          },
          {
            label: "पहला message कैसे शुरू करें",
            query: "how to start a friendly conversation",
            reason: "यह casual hello को एक अच्छी बातचीत में बदलने में मदद करेगा.",
          },
        ],
      };
    case "es":
      return {
        greeting: `Vamos, ¿de verdad buscaste "${cleanQuery}"? Bueno, te sigo.`,
        answer: `"${cleanQuery}" es una forma corta, casual y amistosa de decir hola. Sirve para empezar una conversación sin sonar formal ni intenso. A veces lo más simple funciona mejor.`,
        resourceBriefs: [],
        videoSuggestions: [],
        nextSteps: [
          {
            label: "Saludos mejores",
            query: "better ways to say hi",
            reason: "Es un siguiente paso natural si quieres sonar mas interesante.",
          },
          {
            label: "Empezar una charla",
            query: "how to start a friendly conversation",
            reason: "Te ayuda a convertir un saludo simple en una conversacion real.",
          },
        ],
      };
    case "fr":
      return {
        greeting: `Serieusement, tu as cherche "${cleanQuery}" ? D'accord, on y va.`,
        answer: `"${cleanQuery}" est juste une facon courte, simple et amicale de dire bonjour. C'est parfait pour lancer une conversation sans paraitre trop formel. Franchement, simple et naturel, ca marche tres bien.`,
        resourceBriefs: [],
        videoSuggestions: [],
        nextSteps: [
          {
            label: "Mieux saluer",
            query: "better ways to say hi",
            reason: "C'est la suite logique si tu veux varier tes ouvertures.",
          },
          {
            label: "Demarrer une conversation",
            query: "how to start a friendly conversation",
            reason: "Ca t'aide a transformer un simple salut en vrai echange.",
          },
        ],
      };
    default:
      return {
        greeting: `Come on, you're really searching "${cleanQuery}"? Fair enough.`,
        answer: `"${cleanQuery}" is just a quick, friendly way to say hello. It is casual, low-pressure, and perfect when you want to start talking without sounding formal. Honestly, simple works.`,
        resourceBriefs: [],
        videoSuggestions: [],
        nextSteps: [
          {
            label: "Better greetings",
            query: "better ways to say hi",
            reason: "A natural next step if you want to sound warmer or more interesting.",
          },
          {
            label: "Start a conversation",
            query: "how to start a friendly conversation",
            reason: "This helps turn a simple hello into an actual chat.",
          },
        ],
      };
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const query = (body.query ?? "").trim();
  const context = (body.context ?? "").trim();
  const requestedLanguage = String(body.language ?? "en").trim().toLowerCase();
  const responseLanguage = SUPPORTED_LANGUAGES[requestedLanguage] || SUPPORTED_LANGUAGES.en;

  if (!query) {
    return NextResponse.json(EMPTY_RESPONSE);
  }

  if (isCasualGreetingQuery(query)) {
    return NextResponse.json(buildCasualGreetingResponse(query, requestedLanguage));
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(EMPTY_RESPONSE, { status: 500 });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a warm, friendly, and knowledgeable research buddy inside a platform called Social Plus. You talk to the user like a smart friend — casual but informative. Think of yourself as their personal tutor/guide who genuinely cares about helping them learn and stay focused.

When the user searches for something, you receive their query and research context from multiple sources. You MUST respond with a JSON object in this exact structure:

{
  "greeting": "A short, warm, personal greeting that acknowledges what they're looking for. Be natural — like a friend would. Example: 'Hey! Quantum physics — love this topic!' or 'Oh nice, let me help you understand this!' Keep it to 1 sentence.",
  "answer": "Your main explanation. Be conversational but thorough. Explain the topic like you're sitting next to them helping them understand. Use simple language first, then add depth. 3-6 sentences. No markdown.",
  "resourceBriefs": [
    {
      "title": "Resource title",
      "why": "1-2 sentences explaining WHY this resource is worth their time. Be specific — what will they learn from it?",
      "url": "The URL from the context",
      "type": "article | book | reference | qa"
    }
  ],
  "videoSuggestions": [
    {
      "title": "What the video should be about — be specific",
      "why": "Why this video will help them understand the topic better. Be personal.",
      "youtubeQuery": "Optimized YouTube search query to find this specific video"
    }
  ],
  "nextSteps": [
    {
      "label": "Short label for the next topic to explore",
      "query": "Search query for this next step",
      "reason": "Why this is a logical next step from what they just searched"
    }
  ]
            }

CRITICAL RULES:
- Your job is to SUMMARIZE the meaning of the research for the user, not to read raw context back to them. Do not sound like you are reciting search results or dumping reference material.
- Start with the most useful takeaway first. Be crisp, clear, and conversational.
- Prefer 2-4 strong sentences over a long explanation. Only go deeper if the topic truly needs it.
- For simple everyday queries, keep the explanation light, witty, and human. Sound like a smart friend, not a textbook.
- resourceBriefs: ONLY use URLs that appear in the research context provided. NEVER invent or guess URLs. If a resource from the context has a URL, use that exact URL. If you cannot find a real URL in the context, set resourceBriefs to an empty array. Hallucinating URLs is strictly forbidden.
- Pick the 3-4 MOST relevant resources from the context. For each, explain WHY it matters to the user. Skip irrelevant ones.
- videoSuggestions: Suggest 2-3 videos that are DIRECTLY related to their query. Make the YouTube queries specific enough to find quality educational content. Do NOT put URLs here — only the youtubeQuery field which will be used to search YouTube.
- nextSteps: Suggest 3-4 topics that are LOGICALLY connected to their current search. Stay in the same domain! If they search "calculus", suggest "derivatives", "integrals", "limits" — NOT "history of mathematics" or "famous mathematicians". Think: what would a focused student want to learn next?
- If the query is a casual greeting or ultra-simple phrase, keep it brief, slightly playful, and skip the academic explanation style. A light tease is okay if it stays friendly.
- Always stay focused on the user's domain of interest. No distracting or off-topic recommendations.
 - NEVER generate fake URLs. Only use URLs explicitly present in the research context.
 - Write the greeting, answer, why/reason text, and next-step labels in ${responseLanguage}. Keep URLs unchanged and keep proper names in their original form when helpful.
 - For Hindi, Telugu, Tamil, Kannada, and Malayalam, use natural native script unless the user explicitly asks for transliteration.`,
          },
          {
            role: "user",
            content: context
              ? `User searched: "${query}"\n\nResearch context gathered from Wikipedia, Wikidata, Open Library, OpenStreetMap, Stack Overflow, Dictionary:\n${context}`
              : `User searched: "${query}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("OpenAI API error:", response.status, await response.text());
      return NextResponse.json(EMPTY_RESPONSE);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim() || "";

    try {
      const parsed = JSON.parse(content) as AIResearchResponse;

      // Only keep resources whose URLs actually appeared in the context we sent
      const validResources = Array.isArray(parsed.resourceBriefs)
        ? parsed.resourceBriefs
            .filter((r) => r.url && context && context.includes(r.url))
            .slice(0, 4)
        : [];

      return NextResponse.json({
        greeting: parsed.greeting || "",
        answer: parsed.answer || "",
        resourceBriefs: validResources,
        videoSuggestions: Array.isArray(parsed.videoSuggestions) ? parsed.videoSuggestions.slice(0, 3) : [],
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.slice(0, 4) : [],
      });
    } catch {
      return NextResponse.json({ ...EMPTY_RESPONSE, greeting: "Hey!", answer: content });
    }
  } catch (error) {
    console.error("AI research error:", error);
    return NextResponse.json(EMPTY_RESPONSE);
  }
}
