import { NextRequest, NextResponse } from "next/server";
import { faviconUrl, WELL_KNOWN_ENTITIES } from "@/lib/search-discovery";

export const runtime = "nodejs";

type Suggestion = {
  label: string;
  description?: string;
  url?: string;
  type: "entity" | "query" | "history" | "book" | "post" | "user";
  image?: string;
  category?: string;
  meta?: string;
};

const API_BASE = process.env.SERVER_API_URL || "http://api:8000";
const PUBLIC_API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchMeilisearchSuggestions(query: string): Promise<Suggestion[]> {
  try {
    const res = await fetch(`${API_BASE}/search/?q=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return [];
    const data = await res.json() as {
      books: { id: number; title: string; author: string; sector: string; cover_url?: string }[];
      posts: { id: number; title: string; content: string }[];
      users: { id: number; display_name: string; email: string; headline?: string; avatar_url?: string }[];
    };

    const results: Suggestion[] = [];

    for (const b of (data.books || []).slice(0, 3)) {
      results.push({
        label: b.title,
        description: b.author,
        url: `/dashboard/books/${b.sector}`,
        type: "book",
        image: b.cover_url || undefined,
        category: "Book",
      });
    }
    for (const p of (data.posts || []).slice(0, 2)) {
      results.push({
        label: p.title || p.content?.slice(0, 60) || "Post",
        description: p.content?.slice(0, 80),
        url: `/post/${p.id}`,
        type: "post",
        category: "Post",
      });
    }
    for (const u of (data.users || []).slice(0, 2)) {
      results.push({
        label: u.display_name || u.email,
        description: u.headline || u.email,
        url: `/profile/${u.id}`,
        type: "user",
        image: u.avatar_url ? `${PUBLIC_API_BASE}${u.avatar_url}` : undefined,
        category: "Person",
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function fetchWikipediaSuggestions(query: string): Promise<Suggestion[]> {
  try {
    // Fetch suggestions + thumbnails in one call using the extracts/pageimages API
    const searchUrl = new URL("https://en.wikipedia.org/w/api.php");
    searchUrl.searchParams.set("action", "query");
    searchUrl.searchParams.set("generator", "prefixsearch");
    searchUrl.searchParams.set("gpssearch", query);
    searchUrl.searchParams.set("gpsnamespace", "0");
    searchUrl.searchParams.set("gpslimit", "5");
    searchUrl.searchParams.set("prop", "pageimages|description");
    searchUrl.searchParams.set("piprop", "thumbnail");
    searchUrl.searchParams.set("pithumbsize", "80");
    searchUrl.searchParams.set("pilimit", "5");
    searchUrl.searchParams.set("redirects", "1");
    searchUrl.searchParams.set("format", "json");
    searchUrl.searchParams.set("origin", "*");

    const response = await fetch(searchUrl.toString(), {
      headers: { "User-Agent": "SocialPlus/1.0" },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return [];

    const data = await response.json() as {
      query?: {
        pages?: Record<string, {
          title: string;
          description?: string;
          thumbnail?: { source: string };
        }>;
      };
    };

    const pages = Object.values(data.query?.pages || {});
    return pages.map((page) => ({
      label: page.title,
      description: page.description || "Wikipedia article",
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
      type: "entity" as const,
      image: page.thumbnail?.source,
      category: "Web",
    }));
  } catch {
    return [];
  }
}

function matchWellKnownEntities(query: string): Suggestion[] {
  const lower = query.toLowerCase().trim();
  if (lower.length < 2) return [];
  return Object.entries(WELL_KNOWN_ENTITIES)
    .filter(([key, val]) => key.startsWith(lower) || val.label.toLowerCase().startsWith(lower))
    .slice(0, 3)
    .map(([, val]) => ({
      label: val.label,
      description: val.description,
      url: val.url,
      type: "entity" as const,
      image: faviconUrl(val.domain),
      category: "Site",
    }));
}

function generateQuerySuggestions(query: string): Suggestion[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  return ["news", "explained", "history", "how to", "meaning", "review", "near me"]
    .slice(0, 4)
    .map((suffix) => ({ label: `${trimmed} ${suffix}`, type: "query" as const, category: "Search" }));
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query || query.length < 1) return NextResponse.json<Suggestion[]>([]);

  const [meiliResults, entityMatches, wikiSuggestions] = await Promise.all([
    fetchMeilisearchSuggestions(query),
    Promise.resolve(matchWellKnownEntities(query)),
    fetchWikipediaSuggestions(query),
  ]);

  const querySuggestions = generateQuerySuggestions(query);

  const seen = new Set<string>();
  const results: Suggestion[] = [];

  // Priority: internal Meilisearch → known sites → Wikipedia → query suggestions
  for (const item of [...meiliResults, ...entityMatches, ...wikiSuggestions, ...querySuggestions]) {
    const key = item.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(item);
  }

  return NextResponse.json(results.slice(0, 12));
}
