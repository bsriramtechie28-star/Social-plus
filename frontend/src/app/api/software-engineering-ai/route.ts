import { NextRequest, NextResponse } from "next/server";

type AssistantMessage = {
  role: "user" | "assistant";
  content: string;
};

type SoftwareEngineeringAIResponse = {
  answer: string;
  relatedTopics: string[];
  suggestedQuestions: string[];
};

const EMPTY_RESPONSE: SoftwareEngineeringAIResponse = {
  answer: "",
  relatedTopics: [],
  suggestedQuestions: [],
};

const SOFTWARE_ENGINEERING_CONTEXT = `
Software engineering scope:
- Programming fundamentals: variables, functions, control flow, debugging, clean code.
- Data structures and algorithms: arrays, strings, hash maps, stacks, queues, trees, graphs, recursion, sorting, Big O.
- Object-oriented design: classes, composition, interfaces, encapsulation, module boundaries.
- Frontend engineering: HTML, CSS, JavaScript, TypeScript, React, Next.js, accessibility, UI state.
- Backend engineering: APIs, FastAPI, Node, authentication, validation, error handling, services.
- Databases: SQL, PostgreSQL, schema design, indexing, migrations, caching, transactions.
- Testing and quality: unit tests, integration tests, test strategy, code review, refactoring.
- DevOps and production: Git, Docker, CI/CD, cloud hosting, logs, monitoring, health checks, rollbacks.
- System design and architecture: clients, servers, APIs, queues, storage, scaling, reliability, security.
- Career preparation: projects, GitHub portfolio, resume bullets, interviews, learning roadmap.
`;

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function cleanHistory(value: unknown): AssistantMessage[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const role = (item as { role?: unknown }).role;
      const content = cleanText((item as { content?: unknown }).content, 900);
      if ((role !== "user" && role !== "assistant") || !content) return null;
      return { role, content };
    })
    .filter((item): item is AssistantMessage => Boolean(item))
    .slice(-8);
}

function normalizeStringArray(value: unknown, fallback: string[], limit: number) {
  if (!Array.isArray(value)) return fallback;

  const items = value
    .map((item) => cleanText(item, 120))
    .filter(Boolean)
    .slice(0, limit);

  return items.length > 0 ? items : fallback;
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const question = cleanText((body as { question?: unknown }).question, 1200);
  const history = cleanHistory((body as { history?: unknown }).history);

  if (!question) {
    return NextResponse.json(EMPTY_RESPONSE);
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "Software Engineering AI is not configured. Add OPENAI_API_KEY to the frontend environment.",
        ...EMPTY_RESPONSE,
      },
      { status: 500 },
    );
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.35,
        max_tokens: 900,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are Software Engineering AI inside Social Plus.

Your job is to answer questions about software engineering and directly related computer science topics.

${SOFTWARE_ENGINEERING_CONTEXT}

Rules:
- Stay focused on software engineering and adjacent CS/career topics.
- If the user asks something outside this scope, politely say you only answer software engineering questions and offer a software-engineering reframe.
- Explain with simple language first, then give practical steps or examples.
- Prefer direct, useful answers over long lectures.
- When useful, include small code snippets, but keep them short.
- Do not invent links, sources, credentials, or personal claims.
- Do not say you are browsing the web.
- Return only valid JSON with this exact shape:
{
  "answer": "A helpful answer in plain language. Markdown is allowed for short lists or code.",
  "relatedTopics": ["2 to 5 closely related topic names"],
  "suggestedQuestions": ["3 to 5 useful follow-up questions"]
}`,
          },
          ...history,
          {
            role: "user",
            content: question,
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("Software Engineering AI error:", response.status, await response.text());
      return NextResponse.json(
        {
          error: "Software Engineering AI could not answer right now.",
          ...EMPTY_RESPONSE,
        },
        { status: 502 },
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim() || "";
    const parsed = JSON.parse(content) as Partial<SoftwareEngineeringAIResponse>;

    return NextResponse.json({
      answer:
        cleanText(parsed.answer, 5000) ||
        "I can help with software engineering questions. Try asking about programming, projects, architecture, testing, deployment, or interview preparation.",
      relatedTopics: normalizeStringArray(
        parsed.relatedTopics,
        ["Programming fundamentals", "Projects", "Testing", "System design"],
        5,
      ),
      suggestedQuestions: normalizeStringArray(
        parsed.suggestedQuestions,
        [
          "What should I learn first for software engineering?",
          "Which project should I build for my portfolio?",
          "How do I explain backend architecture in an interview?",
        ],
        5,
      ),
    });
  } catch (error) {
    console.error("Software Engineering AI route failed:", error);
    return NextResponse.json(
      {
        error: "Software Engineering AI could not answer right now.",
        ...EMPTY_RESPONSE,
      },
      { status: 500 },
    );
  }
}
