import { NextRequest, NextResponse } from "next/server";

type SearchKnowledgeResult = {
  title: string;
  description: string;
  url: string;
  source: string;
  image?: string;
  favicon?: string;
};

type SearchMapResult = {
  title: string;
  subtitle: string;
  latitude: number;
  longitude: number;
  source: string;
  openStreetMapUrl: string;
  googleMapsUrl: string;
};

type WikipediaSearchItem = {
  title?: string;
  snippet?: string;
  pageid?: number;
  thumbnail?: { source?: string };
  description?: string;
};

type WikidataSearchItem = {
  id?: string;
  label?: string;
  description?: string;
  concepturi?: string;
};

type OpenLibraryDoc = {
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  key?: string;
};

type OpenStreetMapSearchItem = {
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
};

type SearchResearchAnswer = {
  heading: string;
  abstract: string;
  url: string;
  source: string;
  image?: string;
  relatedTopics: { text: string; url: string }[];
};

type SearchDictionaryResult = {
  word: string;
  phonetic?: string;
  meanings: { partOfSpeech: string; definitions: string[] }[];
  sourceUrl?: string;
};

type SearchQAResult = {
  title: string;
  link: string;
  score: number;
  answerCount: number;
  tags: string[];
  source: string;
};

type SearchMediaResult = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  url: string;
  type: string;
};

type SearchImageResult = {
  id: string;
  image: string;
  thumbnail?: string;
  title: string;
  source: string;
  url: string;
};

type SearchRelatedQuestion = {
  question: string;
  answer?: string;
  url?: string;
  source: string;
};

type SearchEntityFact = {
  label: string;
  value: string;
  url?: string;
};

type SearchEntityRelation = {
  label: string;
  name: string;
  url?: string;
};

type SearchEntityTimelineEntry = {
  label: string;
  name: string;
  start?: string;
  end?: string;
  current?: boolean;
  url?: string;
};

type SearchProfileLink = {
  label: string;
  url: string;
  source: string;
};

type SearchEntityProfile = {
  name: string;
  subtitle: string;
  summary: string;
  image?: string;
  source: string;
  facts: SearchEntityFact[];
  relatedPeople: SearchEntityRelation[];
  timeline: SearchEntityTimelineEntry[];
  profiles: SearchProfileLink[];
};

type WorldSearchResponse = {
  knowledgeResults: SearchKnowledgeResult[];
  mapResults: SearchMapResult[];
  researchAnswer?: SearchResearchAnswer;
  dictionary?: SearchDictionaryResult;
  qaResults: SearchQAResult[];
  mediaResults: SearchMediaResult[];
  imageResults: SearchImageResult[];
  relatedQuestions: SearchRelatedQuestion[];
  sources: string[];
  entityCategory?: string;
  entityProfile?: SearchEntityProfile;
  suggestedSearches: string[];
};

type SearchLocationHint = {
  countryCode?: string;
  countryName?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
};

type RankedMapResult = SearchMapResult & {
  distanceKm?: number;
};

const REQUEST_HEADERS = {
  "User-Agent": "SocialPlus/1.0 (Personalized search)",
};

const INTERNAL_API = process.env.SERVER_API_URL || "http://api:8000";
const BRAVE_SEARCH_API_KEY = process.env.BRAVE_SEARCH_API_KEY?.trim() || "";
const TAVILY_API_KEY = process.env.TAVILY_API_KEY?.trim() || "";
const SERPAPI_API_KEY = process.env.SERPAPI_API_KEY?.trim() || "";

/** Query our own Meilisearch-powered crawled web-page index (BM25 ranking). */
async function searchPlatformIndex(query: string): Promise<SearchKnowledgeResult[]> {
  try {
    const url = `${INTERNAL_API}/search/web?q=${encodeURIComponent(query)}&limit=8`;
    const res = await fetch(url, {
      headers: REQUEST_HEADERS,
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return [];
    const hits = await res.json() as {
      id?: string;
      url?: string;
      title?: string;
      description?: string;
      domain?: string;
      category?: string;
    }[];
    return hits
      .filter((h) => h.title && h.url)
      .map((h) => ({
        title: h.title!,
        description: h.description || "",
        url: h.url!,
        source: h.domain || "Platform Index",
        favicon: h.domain
          ? `https://www.google.com/s2/favicons?domain=${h.domain}&sz=32`
          : undefined,
      }));
  } catch {
    return [];
  }
}

const MAX_MAP_RESULTS = 4;
const LOCALIZED_LANGUAGE_CODES = new Set(["en", "hi", "te", "ta", "kn", "ml", "es", "fr"]);

function normalizeLanguageCode(value: string | null | undefined) {
  const normalized = value?.trim().toLowerCase() || "en";
  return LOCALIZED_LANGUAGE_CODES.has(normalized) ? normalized : "en";
}

function cleanMarkup(value: string) {
  return stripHtml(
    value
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#x2022;/g, "·")
      .replace(/Â·/g, "·"),
  );
}

function stripHtml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") // unwrap CDATA
    .replace(/<[^>]+>/g, "")                        // strip tags
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&#x2022;/g, "·")
    .replace(/\s+/g, " ").trim();
}

function titleCase(value: string) {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatWikidataTime(value: string) {
  const match = value.match(/^\+?(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return value;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(date.getTime())) return year;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function scoreEntityMatch(query: string, item: WikidataSearchItem) {
  const normalizedQuery = normalizeText(query);
  const normalizedLabel = normalizeText(item.label || "");
  const normalizedDescription = normalizeText(item.description || "");
  const queryTokens = normalizedQuery.split(" ").filter(Boolean);

  let score = 0;
  if (normalizedLabel === normalizedQuery) score += 100;
  if (normalizedLabel.startsWith(normalizedQuery)) score += 35;
  if (normalizedLabel.includes(normalizedQuery)) score += 20;
  if (queryTokens.every((token) => normalizedLabel.includes(token))) score += 15;
  if (/actor|actress|producer|director|musician|politician|athlete|person/.test(normalizedDescription)) score += 12;
  if (/film|movie|cinema|music|song/.test(normalizedDescription)) score += 5;

  return score;
}

function getUrlHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isGoogleNewsWrapperUrl(url: string) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, "");
    if (hostname !== "news.google.com") return false;

    return [
      "/rss/articles/",
      "/__i/rss/rd/articles/",
      "/articles/",
      "/read/",
      "/__i/rss/rd/read/",
    ].some((prefix) => parsed.pathname.startsWith(prefix));
  } catch {
    return false;
  }
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#38;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function isLikelyPublisherUrl(url: string) {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, "");
    const blockedHosts = new Set([
      "google-analytics.com",
      "googletagmanager.com",
      "fonts.googleapis.com",
      "fonts.gstatic.com",
    ]);

    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    if (isGoogleNewsWrapperUrl(url)) return false;
    if (hostname === "news.google.com") return false;
    if (blockedHosts.has(hostname)) return false;
    if (hostname === "googleusercontent.com" || hostname.endsWith(".googleusercontent.com")) return false;
    if (hostname === "gstatic.com" || hostname.endsWith(".gstatic.com")) return false;
    if (
      hostname === "google.com"
      && (
        parsed.pathname === "/"
        || parsed.pathname.startsWith("/search")
        || parsed.pathname.startsWith("/url")
      )
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

function extractGoogleNewsDecoderParams(html: string) {
  const articleId = html.match(/data-n-a-id="([^"]+)"/)?.[1]?.trim();
  const timestamp = html.match(/data-n-a-ts="([^"]+)"/)?.[1]?.trim();
  const signature = html.match(/data-n-a-sg="([^"]+)"/)?.[1]?.trim();

  if (!articleId || !timestamp || !signature) {
    return null;
  }

  return { articleId, timestamp, signature };
}

function buildGoogleNewsDecodeBody(params: {
  articleId: string;
  timestamp: string;
  signature: string;
}) {
  const rpcPayload = `["garturlreq",[["X","X",["X","X"],null,null,1,1,"US:en",null,1,null,null,null,null,null,0,1],"X","X",1,[1,1,1],1,1,null,0,0,null,0],"${params.articleId}",${params.timestamp},"${params.signature}"]`;
  return `f.req=${encodeURIComponent(JSON.stringify([
    [[
      "Fbv4je",
      rpcPayload,
      null,
      "generic",
    ]],
  ]))}`;
}

function extractGoogleNewsBatchedUrl(responseText: string) {
  const lines = responseText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    if (!line.startsWith("[")) continue;

    try {
      const payload = JSON.parse(line) as unknown[];
      for (const entry of payload) {
        if (!Array.isArray(entry) || entry[1] !== "Fbv4je" || typeof entry[2] !== "string") {
          continue;
        }

        const decoded = JSON.parse(entry[2]) as unknown[];
        const candidate = typeof decoded[1] === "string" ? decoded[1] : "";
        if (candidate && isLikelyPublisherUrl(candidate)) {
          return candidate;
        }
      }
    } catch {
      // Ignore non-JSON batchexecute lines.
    }
  }

  return "";
}

async function decodeGoogleNewsArticleUrl(params: {
  articleId: string;
  timestamp: string;
  signature: string;
}) {
  try {
    const response = await fetch("https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je", {
      method: "POST",
      headers: {
        ...REQUEST_HEADERS,
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Referer: "https://news.google.com/",
      },
      body: buildGoogleNewsDecodeBody(params),
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 180 },
    });

    if (!response.ok) return "";

    const responseText = await response.text();
    return extractGoogleNewsBatchedUrl(responseText);
  } catch {
    return "";
  }
}

function extractDirectUrlFromGoogleNewsHtml(html: string) {
  const patterns = [
    /<meta[^>]+http-equiv=["']refresh["'][^>]+content=["'][^"']*url=([^"'>]+)/i,
    /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
    /<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i,
    /window\.location(?:\.replace|\.assign)?\(["']([^"']+)["']\)/i,
    /(?:data-n-au|data-url)=["']([^"']+)["']/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    const candidate = decodeHtmlEntities(match?.[1]?.trim() || "");
    if (candidate && isLikelyPublisherUrl(candidate)) {
      return candidate;
    }
  }

  const inlineUrls = html.match(/https?:\/\/[^"'\\\s<>]+/g) || [];
  return inlineUrls
    .map((candidate) => decodeHtmlEntities(candidate.trim()))
    .find((candidate) => isLikelyPublisherUrl(candidate));
}

async function resolveGoogleNewsArticleUrl(url: string) {
  if (!isGoogleNewsWrapperUrl(url)) return url;

  try {
    const response = await fetch(url, {
      headers: {
        ...REQUEST_HEADERS,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 180 },
    });

    const redirectedUrl = response.url || url;
    if (!isGoogleNewsWrapperUrl(redirectedUrl) && isLikelyPublisherUrl(redirectedUrl)) {
      return redirectedUrl;
    }

    const html = await response.text();
    const decodeParams = extractGoogleNewsDecoderParams(html);
    if (decodeParams) {
      const batchedUrl = await decodeGoogleNewsArticleUrl(decodeParams);
      if (batchedUrl) {
        return batchedUrl;
      }
    }

    return extractDirectUrlFromGoogleNewsHtml(html) || url;
  } catch {
    return url;
  }
}

function getKnowledgeResultWeight(item: SearchKnowledgeResult) {
  const host = getUrlHostname(item.url);
  if (host.includes("instagram.com")) return 120;
  if (host.includes("youtube.com")) return 118;
  if (host.includes("facebook.com")) return 116;
  if (host.includes("x.com") || host.includes("twitter.com")) return 114;
  if (host.includes("imdb.com")) return 112;
  if (host.includes("themoviedb.org")) return 110;
  if (host.includes("spotify.com")) return 108;
  if (item.source === "Official website") return 106;
  if (item.source.startsWith("News")) return 95;
  if (host.includes("wikipedia.org")) return 70;
  if (host.includes("wikidata.org")) return 60;
  if (host) return 85;
  return 50;
}

function dedupeImageResults(items: SearchImageResult[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.image || item.url;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function dedupeRelatedQuestions(items: SearchRelatedQuestion[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = normalizeText(item.question);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function fetchJsonWithInit<T>(
  url: string,
  init?: RequestInit & { next?: { revalidate?: number } },
): Promise<T | null> {
  try {
    const response = await fetch(url, init);
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  }
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: REQUEST_HEADERS,
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      return null;
    }

    return await response.json() as T;
  } catch {
    return null;
  }
}

function parseCoordinate(value: string | null) {
  if (!value) return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function getDistanceKm(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
) {
  const earthRadiusKm = 6371;
  const deltaLatitude = toRadians(latitudeB - latitudeA);
  const deltaLongitude = toRadians(longitudeB - longitudeA);
  const a =
    Math.sin(deltaLatitude / 2) ** 2
    + Math.cos(toRadians(latitudeA))
      * Math.cos(toRadians(latitudeB))
      * Math.sin(deltaLongitude / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildViewBox(latitude: number, longitude: number) {
  const latitudeSpan = 0.55;
  const longitudeSpan = Math.max(
    0.65,
    latitudeSpan / Math.max(0.3, Math.cos(toRadians(latitude))),
  );
  const north = Math.min(90, latitude + latitudeSpan);
  const south = Math.max(-90, latitude - latitudeSpan);
  const east = Math.min(180, longitude + longitudeSpan);
  const west = Math.max(-180, longitude - longitudeSpan);

  return `${west},${north},${east},${south}`;
}

function buildLocalizedMapQuery(query: string, locationHint: SearchLocationHint) {
  const locality = [locationHint.city, locationHint.region, locationHint.countryName]
    .filter((part): part is string => Boolean(part))
    .filter((part, index, parts) => parts.findIndex((value) => value === part) === index)
    .filter((part) => !query.toLowerCase().includes(part.toLowerCase()));

  return locality.length > 0 ? `${query} near ${locality.join(", ")}` : query;
}

function dedupeMapResults(items: RankedMapResult[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = `${item.title.toLowerCase()}:${item.latitude.toFixed(4)}:${item.longitude.toFixed(4)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function searchWikipedia(query: string, languageCode: string): Promise<SearchKnowledgeResult[]> {
  const wikipediaLanguage = normalizeLanguageCode(languageCode);
  const wikipediaHost = `${wikipediaLanguage}.wikipedia.org`;
  // Use generator=prefixsearch + pageimages to get titles + thumbnails in one call
  const url = new URL(`https://${wikipediaHost}/w/api.php`);
  url.searchParams.set("action", "query");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", query);
  url.searchParams.set("gsrlimit", "4");
  url.searchParams.set("prop", "pageimages|description|extracts");
  url.searchParams.set("piprop", "thumbnail");
  url.searchParams.set("pithumbsize", "200");
  url.searchParams.set("pilimit", "4");
  url.searchParams.set("exintro", "1");
  url.searchParams.set("explaintext", "1");
  url.searchParams.set("exsentences", "2");
  url.searchParams.set("redirects", "1");
  url.searchParams.set("utf8", "1");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const data = await fetchJson<{
    query?: {
      pages?: Record<string, WikipediaSearchItem & { extract?: string }>;
    };
  }>(url.toString());

  const pages = Object.values(data?.query?.pages || {});
  return pages
    .filter((p) => p.title)
    .map((p) => ({
      title: p.title!,
      description: p.description || stripHtml(p.extract || "Explore this topic from the encyclopedia."),
      url: p.pageid
        ? `https://${wikipediaHost}/?curid=${p.pageid}`
        : `https://${wikipediaHost}/wiki/${encodeURIComponent(p.title || "")}`,
      source: "Wikipedia",
      image: p.thumbnail?.source,
      favicon: `https://www.google.com/s2/favicons?domain=${wikipediaHost}&sz=32`,
    }));
}

async function searchWikidata(query: string, languageCode: string): Promise<{ results: SearchKnowledgeResult[]; topCategory?: string; topEntityId?: string }> {
  const wikidataLanguage = normalizeLanguageCode(languageCode);
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbsearchentities");
  url.searchParams.set("search", query);
  url.searchParams.set("language", wikidataLanguage);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "5");

  const data = await fetchJson<{ search?: WikidataSearchItem[] }>(url.toString());
  const items = data?.search || [];

  // Derive entity category from the first exact/close match description
  // Descriptions often contain the type, e.g. "frozen dessert", "food product", "person", "city in ..."
  function classifyDesc(desc: string): string | undefined {
    if (desc.includes("food") || desc.includes("dessert") || desc.includes("dish") || desc.includes("cuisine") || desc.includes("drink") || desc.includes("beverage")) return "Food & Drink";
    if (desc.includes("person") || desc.includes("politician") || desc.includes("actor") || desc.includes("musician") || desc.includes("scientist") || desc.includes("athlete")) return "Person";
    if (desc.includes("city") || desc.includes("town") || desc.includes("village") || desc.includes("country") || desc.includes("region") || desc.includes("district")) return "Place";
    if (desc.includes("film") || desc.includes("movie") || desc.includes("television") || desc.includes("series") || desc.includes("tv show")) return "Film & TV";
    if (desc.includes("book") || desc.includes("novel") || desc.includes("publication")) return "Book";
    if (desc.includes("company") || desc.includes("organization") || desc.includes("corporation") || desc.includes("brand")) return "Organization";
    if (desc.includes("software") || desc.includes("programming") || desc.includes("technology") || desc.includes("computing")) return "Technology";
    if (desc.includes("music") || desc.includes("song") || desc.includes("album") || desc.includes("band")) return "Music";
    if (desc.includes("sport") || desc.includes("game") || desc.includes("team")) return "Sport";
    if (desc.includes("animal") || desc.includes("plant") || desc.includes("species")) return "Nature";
    return undefined;
  }
  const topItem = [...items].sort((left, right) => scoreEntityMatch(query, right) - scoreEntityMatch(query, left))[0];
  const topCategory = [topItem, ...items]
    .filter((i): i is WikidataSearchItem => Boolean(i))
    .filter((i) => i.label?.toLowerCase() === query.toLowerCase() || i.description)
    .map((i) => classifyDesc(i.description?.toLowerCase() || ""))
    .find((c): c is string => c !== undefined);

  return {
    results: items
      .filter((item) => item.label)
      .slice(0, 4)
      .map((item) => ({
        title: item.label!,
        description: item.description || "Structured entity data from Wikidata.",
        url: item.concepturi || `https://www.wikidata.org/wiki/${encodeURIComponent(item.label || "")}`,
        source: "Wikidata",
        favicon: `https://www.google.com/s2/favicons?domain=wikidata.org&sz=32`,
      })),
    topCategory,
    topEntityId: topItem?.id,
  };
}

type WikidataClaim = {
  mainsnak?: { datavalue?: { value?: unknown } };
  qualifiers?: Record<string, Array<{ datavalue?: { value?: unknown } }>>;
};

type WikidataApiEntity = {
  labels?: Record<string, { value?: string }>;
  descriptions?: Record<string, { value?: string }>;
  claims?: Record<string, WikidataClaim[]>;
  sitelinks?: Record<string, { title?: string }>;
};

async function fetchWikidataEntities(ids: string[], languageCode: string) {
  if (ids.length === 0) return {} as Record<string, WikidataApiEntity>;
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbgetentities");
  url.searchParams.set("ids", ids.join("|"));
  url.searchParams.set("languages", `${normalizeLanguageCode(languageCode)}|en`);
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");
  url.searchParams.set("props", "labels|descriptions|claims|sitelinks");
  const data = await fetchJson<{ entities?: Record<string, WikidataApiEntity> }>(url.toString());
  return data?.entities || {};
}

function getClaimValue(entity: WikidataApiEntity | undefined, property: string) {
  return entity?.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;
}

function getClaimEntityId(claim: WikidataClaim | undefined) {
  const value = claim?.mainsnak?.datavalue?.value as { id?: string; ["numeric-id"]?: number } | undefined;
  if (!value) return undefined;
  return value.id || (typeof value["numeric-id"] === "number" ? `Q${value["numeric-id"]}` : undefined);
}

function getClaimQualifierTime(claim: WikidataClaim | undefined, property: string) {
  const value = claim?.qualifiers?.[property]?.[0]?.datavalue?.value as { time?: string } | undefined;
  return value?.time;
}

function formatWikidataYear(value: string | undefined) {
  if (!value) return undefined;
  const match = value.match(/^\+?(-?\d{1,4})/);
  return match?.[1];
}

function getAgeFromWikidataTime(value: string | undefined) {
  if (!value) return undefined;
  const match = value.match(/^\+?(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return undefined;

  const [, year, month, day] = match;
  const birthDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(birthDate.getTime())) return undefined;

  const now = new Date();
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const hasBirthdayPassed =
    now.getUTCMonth() > birthDate.getUTCMonth()
    || (now.getUTCMonth() === birthDate.getUTCMonth() && now.getUTCDate() >= birthDate.getUTCDate());
  if (!hasBirthdayPassed) age -= 1;

  return age >= 0 ? age : undefined;
}

function formatHeightValue(value: { amount?: string; unit?: string } | undefined) {
  if (!value?.amount) return undefined;
  const numericValue = Math.abs(Number(value.amount));
  if (!Number.isFinite(numericValue)) return undefined;

  const meters = numericValue > 10 ? numericValue / 100 : numericValue;
  if (!Number.isFinite(meters) || meters <= 0) return undefined;
  if (meters >= 0.5 && meters <= 3) return `${meters.toFixed(2)} m`;

  return `${numericValue.toFixed(0)} cm`;
}

function getEntityIdClaim(entity: WikidataApiEntity | undefined, property: string) {
  const value = getClaimValue(entity, property) as { id?: string; ["numeric-id"]?: number } | undefined;
  if (!value) return undefined;
  return value.id || (typeof value["numeric-id"] === "number" ? `Q${value["numeric-id"]}` : undefined);
}

function getEntityIdsClaim(entity: WikidataApiEntity | undefined, property: string) {
  return (entity?.claims?.[property] || [])
    .map((claim) => {
      const value = claim?.mainsnak?.datavalue?.value as { id?: string; ["numeric-id"]?: number } | undefined;
      return value?.id || (typeof value?.["numeric-id"] === "number" ? `Q${value["numeric-id"]}` : undefined);
    })
    .filter((id): id is string => Boolean(id));
}

function getStringClaim(entity: WikidataApiEntity | undefined, property: string) {
  const value = getClaimValue(entity, property);
  return typeof value === "string" ? value : undefined;
}

function getTimeClaim(entity: WikidataApiEntity | undefined, property: string) {
  const value = getClaimValue(entity, property) as { time?: string } | undefined;
  return value?.time ? formatWikidataTime(value.time) : undefined;
}

function getEntityLabel(entities: Record<string, WikidataApiEntity>, id: string | undefined) {
  if (!id) return undefined;
  const entity = entities[id];
  const english = entity?.labels?.en?.value;
  if (english) return english;
  const firstLabel = Object.values(entity?.labels || {}).find((label) => label.value)?.value;
  return firstLabel;
}

function getEntityWikipediaUrl(entities: Record<string, WikidataApiEntity>, id: string | undefined, languageCode: string) {
  if (!id) return undefined;
  const entity = entities[id];
  const wikiKey = `${normalizeLanguageCode(languageCode)}wiki`;
  const title = entity?.sitelinks?.[wikiKey]?.title || entity?.sitelinks?.enwiki?.title;
  if (!title) return undefined;
  const host = entity?.sitelinks?.[wikiKey]?.title
    ? `${normalizeLanguageCode(languageCode)}.wikipedia.org`
    : "en.wikipedia.org";
  return `https://${host}/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
}

function buildProfileLinks(entity: WikidataApiEntity | undefined) {
  const profiles: SearchProfileLink[] = [];
  const officialWebsite = getStringClaim(entity, "P856");
  const instagram = getStringClaim(entity, "P2003");
  const facebook = getStringClaim(entity, "P2013");
  const youtube = getStringClaim(entity, "P2397");
  const twitter = getStringClaim(entity, "P2002");
  const imdbId = getStringClaim(entity, "P345");
  const tmdbId = getStringClaim(entity, "P4985");
  const spotify = getStringClaim(entity, "P1902");

  if (officialWebsite) profiles.push({ label: "Official website", url: officialWebsite, source: "Official website" });
  if (instagram) profiles.push({ label: "Instagram", url: `https://www.instagram.com/${instagram.replace(/^@/, "")}/`, source: "Instagram" });
  if (facebook) profiles.push({ label: "Facebook", url: `https://www.facebook.com/${facebook}`, source: "Facebook" });
  if (youtube) profiles.push({ label: "YouTube", url: `https://www.youtube.com/channel/${youtube}`, source: "YouTube" });
  if (twitter) profiles.push({ label: "X", url: `https://x.com/${twitter.replace(/^@/, "")}`, source: "X" });
  if (imdbId) profiles.push({ label: "IMDb", url: `https://www.imdb.com/name/${imdbId}/`, source: "IMDb" });
  if (tmdbId) profiles.push({ label: "TMDb", url: `https://www.themoviedb.org/person/${tmdbId}`, source: "TMDb" });
  if (spotify) profiles.push({ label: "Spotify", url: `https://open.spotify.com/artist/${spotify}`, source: "Spotify" });

  return profiles;
}

function buildProfileKnowledgeResults(profiles: SearchProfileLink[], name: string): SearchKnowledgeResult[] {
  return profiles.map((profile) => ({
    title: name,
    description: `${profile.label} profile for ${name}`,
    url: profile.url,
    source: profile.source,
    favicon: `https://www.google.com/s2/favicons?domain=${getUrlHostname(profile.url)}&sz=32`,
  }));
}

async function buildEntityProfile(
  entityId: string | undefined,
  query: string,
  languageCode: string,
  wikipediaResults: SearchKnowledgeResult[],
): Promise<SearchEntityProfile | undefined> {
  if (!entityId) return undefined;

  const entities = await fetchWikidataEntities([entityId], languageCode);
  const entity = entities[entityId];
  if (!entity) return undefined;

  const relatedIds = [
    getEntityIdClaim(entity, "P19"),
    ...getEntityIdsClaim(entity, "P27"),
    ...getEntityIdsClaim(entity, "P106"),
    ...getEntityIdsClaim(entity, "P413"),
    getEntityIdClaim(entity, "P69"),
    ...getEntityIdsClaim(entity, "P54"),
    ...getEntityIdsClaim(entity, "P108"),
    ...getEntityIdsClaim(entity, "P26"),
    ...getEntityIdsClaim(entity, "P40"),
    ...getEntityIdsClaim(entity, "P22"),
    ...getEntityIdsClaim(entity, "P25"),
    ...getEntityIdsClaim(entity, "P3373"),
  ].filter((id): id is string => Boolean(id));

  const relatedEntities = await fetchWikidataEntities([...new Set(relatedIds)], languageCode);
  const allEntities = { ...entities, ...relatedEntities };

  const name = getEntityLabel(allEntities, entityId) || titleCase(query);
  const subtitle =
    entity.descriptions?.[normalizeLanguageCode(languageCode)]?.value
    || entity.descriptions?.en?.value
    || "Public figure";

  const wikiUrl =
    getEntityWikipediaUrl(allEntities, entityId, languageCode)
    || wikipediaResults.find((item) => normalizeText(item.title) === normalizeText(name))?.url;

  const summary =
    wikipediaResults.find((item) => normalizeText(item.title) === normalizeText(name))?.description
    || wikipediaResults[0]?.description
    || subtitle;

  const image =
    wikipediaResults.find((item) => normalizeText(item.title) === normalizeText(name) && item.image)?.image
    || wikipediaResults.find((item) => item.image)?.image;

  const facts: SearchEntityFact[] = [];
  const bornTime = getClaimValue(entity, "P569") as { time?: string } | undefined;
  const born = bornTime?.time ? formatWikidataTime(bornTime.time) : undefined;
  const age = getAgeFromWikidataTime(bornTime?.time);
  const birthPlaceId = getEntityIdClaim(entity, "P19");
  const spouseIds = getEntityIdsClaim(entity, "P26");
  const childIds = getEntityIdsClaim(entity, "P40");
  const fatherId = getEntityIdClaim(entity, "P22");
  const motherId = getEntityIdClaim(entity, "P25");
  const siblingIds = getEntityIdsClaim(entity, "P3373");
  const occupationId = getEntityIdClaim(entity, "P106");
  const citizenshipId = getEntityIdClaim(entity, "P27");
  const positionIds = getEntityIdsClaim(entity, "P413");
  const heightValue = getClaimValue(entity, "P2048") as { amount?: string; unit?: string } | undefined;
  const fullName = getStringClaim(entity, "P1477");

  const sportsTeamTimeline = (entity.claims?.P54 || [])
    .map((claim): SearchEntityTimelineEntry | null => {
      const teamId = getClaimEntityId(claim);
      if (!teamId) return null;

      const start = formatWikidataYear(getClaimQualifierTime(claim, "P580"));
      const end = formatWikidataYear(getClaimQualifierTime(claim, "P582"));
      const pointInTime = formatWikidataYear(getClaimQualifierTime(claim, "P585"));
      const fallbackDate = pointInTime || start;

      return {
        label: "Team",
        name: getEntityLabel(allEntities, teamId) || teamId,
        start: start || fallbackDate,
        end,
        current: !end,
        url: getEntityWikipediaUrl(allEntities, teamId, languageCode),
      } satisfies SearchEntityTimelineEntry;
    })
    .filter((item): item is SearchEntityTimelineEntry => item !== null);

  const employerTimeline = sportsTeamTimeline.length === 0
    ? (entity.claims?.P108 || [])
        .map((claim): SearchEntityTimelineEntry | null => {
          const orgId = getClaimEntityId(claim);
          if (!orgId) return null;

          const start = formatWikidataYear(getClaimQualifierTime(claim, "P580"));
          const end = formatWikidataYear(getClaimQualifierTime(claim, "P582"));
          return {
            label: "Organization",
            name: getEntityLabel(allEntities, orgId) || orgId,
            start,
            end,
            current: !end,
            url: getEntityWikipediaUrl(allEntities, orgId, languageCode),
          } satisfies SearchEntityTimelineEntry;
        })
        .filter((item): item is SearchEntityTimelineEntry => item !== null)
    : [];

  const timeline = [...sportsTeamTimeline, ...employerTimeline]
    .sort((left, right) => {
      if (Boolean(left.current) !== Boolean(right.current)) return left.current ? -1 : 1;
      return (right.start || "").localeCompare(left.start || "");
    })
    .filter((item, index, items) => items.findIndex((candidate) => candidate.name === item.name) === index)
    .slice(0, 10);

  const currentTimeline = timeline.filter((item) => item.current);
  const formerTimeline = timeline.filter((item) => !item.current);

  if (born) facts.push({ label: "Born", value: age ? `${born} (age ${age})` : born });
  if (birthPlaceId) facts.push({ label: "Birth place", value: getEntityLabel(allEntities, birthPlaceId) || "Unknown", url: getEntityWikipediaUrl(allEntities, birthPlaceId, languageCode) });
  if (fullName && normalizeText(fullName) !== normalizeText(name)) facts.push({ label: "Full name", value: fullName });
  if (occupationId) facts.push({ label: "Occupation", value: getEntityLabel(allEntities, occupationId) || subtitle });
  if (citizenshipId) facts.push({ label: "Citizenship", value: getEntityLabel(allEntities, citizenshipId) || "Unknown" });
  if (positionIds.length > 0) facts.push({ label: "Position", value: positionIds.slice(0, 2).map((id) => getEntityLabel(allEntities, id) || id).join(", ") });
  const formattedHeight = formatHeightValue(heightValue);
  if (formattedHeight) facts.push({ label: "Height", value: formattedHeight });
  if (currentTimeline.length > 0) facts.push({ label: currentTimeline.length > 1 ? "Current teams" : "Current team", value: currentTimeline.map((item) => item.name).join(", ") });
  if (formerTimeline.length > 0) facts.push({ label: formerTimeline.length > 2 ? "Clubs played for" : "Previous team", value: formerTimeline.map((item) => item.name).slice(0, 5).join(", ") });
  if (spouseIds.length > 0) facts.push({ label: "Spouse", value: spouseIds.map((id) => getEntityLabel(allEntities, id) || id).join(", ") });
  if (childIds.length > 0) facts.push({ label: "Children", value: childIds.map((id) => getEntityLabel(allEntities, id) || id).join(", ") });
  if (siblingIds.length > 0) facts.push({ label: "Siblings", value: siblingIds.map((id) => getEntityLabel(allEntities, id) || id).join(", ") });
  if (fatherId || motherId) {
    facts.push({
      label: "Parents",
      value: [fatherId, motherId]
        .filter((id): id is string => Boolean(id))
        .map((id) => getEntityLabel(allEntities, id) || id)
        .join(", "),
    });
  }

  const relatedPeople: SearchEntityRelation[] = [
    ...spouseIds.map((id) => ({ label: "Spouse", name: getEntityLabel(allEntities, id) || id, url: getEntityWikipediaUrl(allEntities, id, languageCode) })),
    ...childIds.map((id) => ({ label: "Child", name: getEntityLabel(allEntities, id) || id, url: getEntityWikipediaUrl(allEntities, id, languageCode) })),
    ...siblingIds.map((id) => ({ label: "Sibling", name: getEntityLabel(allEntities, id) || id, url: getEntityWikipediaUrl(allEntities, id, languageCode) })),
    ...[fatherId, motherId]
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ label: "Parent", name: getEntityLabel(allEntities, id) || id, url: getEntityWikipediaUrl(allEntities, id, languageCode) })),
  ].slice(0, 8);

  const profiles = buildProfileLinks(entity);
  if (wikiUrl) {
    profiles.push({ label: "Wikipedia", url: wikiUrl, source: "Wikipedia" });
  }

  if (!summary && facts.length === 0 && profiles.length === 0) return undefined;

  return {
    name,
    subtitle: titleCase(subtitle),
    summary,
    image,
    source: "Wikidata + Wikipedia",
    facts,
    relatedPeople,
    timeline,
    profiles,
  };
}

async function searchOpenLibrary(query: string): Promise<SearchKnowledgeResult[]> {
  // Only search Open Library when the query is clearly book-related
  const isBookQuery = /book|novel|author|read|literature|fiction|nonfiction|bibliography|isbn|publish/i.test(query);
  if (!isBookQuery) return [];

  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "4");
  url.searchParams.set("fields", "key,title,author_name,first_publish_year,cover_i");

  const data = await fetchJson<{ docs?: OpenLibraryDoc[] }>(url.toString());
  const items = data?.docs || [];

  return items
    .filter((item) => item.title)
    .map((item) => {
      const author = item.author_name?.[0];
      const year = item.first_publish_year;
      return {
        title: item.title!,
        description: [author ? `By ${author}` : null, year ? `First published ${year}` : null].filter(Boolean).join(" · ") || "Book from Open Library.",
        url: item.key ? `https://openlibrary.org${item.key}` : `https://openlibrary.org/search?q=${encodeURIComponent(item.title || "")}`,
        source: "Open Library",
        favicon: `https://www.google.com/s2/favicons?domain=openlibrary.org&sz=32`,
      };
    });
}

async function searchNews(query: string): Promise<SearchKnowledgeResult[]> {
  try {
    const googleRss = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(googleRss, {
      headers: { "User-Agent": "SocialPlus/1.0" },
      signal: AbortSignal.timeout(3500),
      next: { revalidate: 180 },
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];

    const results: SearchKnowledgeResult[] = [];
    for (const item of items.slice(0, 5)) {
      const title = cleanMarkup((item.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const link = (item.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "";
      const desc = cleanMarkup((item.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || "");
      const sourceName = cleanMarkup((item.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || "News");
      if (!title || !link) continue;
      results.push({
        title,
        description: desc.slice(0, 140) || sourceName,
        url: link,
        source: `News · ${sourceName}`,
        favicon: `https://www.google.com/s2/favicons?domain=news.google.com&sz=32`,
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function searchNewsDirect(query: string): Promise<SearchKnowledgeResult[]> {
  try {
    const googleRss = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(googleRss, {
      headers: { "User-Agent": "SocialPlus/1.0" },
      signal: AbortSignal.timeout(3500),
      next: { revalidate: 180 },
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
    const results = await Promise.all(items.slice(0, 5).map(async (item): Promise<SearchKnowledgeResult | null> => {
      const title = cleanMarkup((item.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const link = (item.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "";
      const desc = cleanMarkup((item.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || "");
      const sourceName = cleanMarkup((item.match(/<source[^>]*>([\s\S]*?)<\/source>/) || [])[1] || "News");
      if (!title || !link) return null;

      const resolvedUrl = await resolveGoogleNewsArticleUrl(link);
      const faviconDomain = getUrlHostname(resolvedUrl) || "news.google.com";

      return {
        title,
        description: desc.slice(0, 140) || sourceName,
        url: resolvedUrl,
        source: `News - ${sourceName}`,
        favicon: `https://www.google.com/s2/favicons?domain=${faviconDomain}&sz=32`,
      } satisfies SearchKnowledgeResult;
    }));

    const filteredResults: SearchKnowledgeResult[] = [];
    for (const item of results) {
      if (item) filteredResults.push(item);
    }
    return filteredResults;
  } catch {
    return [];
  }
}

type SearchProviderPayload = {
  webResults: SearchKnowledgeResult[];
  imageResults: SearchImageResult[];
  relatedQuestions: SearchRelatedQuestion[];
  entityProfile?: Partial<SearchEntityProfile>;
  answer?: string;
};

async function searchBrave(query: string): Promise<SearchProviderPayload> {
  if (!BRAVE_SEARCH_API_KEY) {
    return { webResults: [], imageResults: [], relatedQuestions: [] };
  }

  const headers = {
    Accept: "application/json",
    "X-Subscription-Token": BRAVE_SEARCH_API_KEY,
  };

  const webUrl = new URL("https://api.search.brave.com/res/v1/web/search");
  webUrl.searchParams.set("q", query);
  webUrl.searchParams.set("count", "8");
  webUrl.searchParams.set("country", "us");
  webUrl.searchParams.set("search_lang", "en");

  const imageUrl = new URL("https://api.search.brave.com/res/v1/images/search");
  imageUrl.searchParams.set("q", query);
  imageUrl.searchParams.set("count", "8");

  const [webData, imageData] = await Promise.all([
    fetchJsonWithInit<{
      web?: {
        results?: Array<{
          title?: string;
          description?: string;
          url?: string;
          profile?: { long_name?: string; img?: string };
        }>;
      };
      discussions?: {
        results?: Array<{
          title?: string;
          description?: string;
          url?: string;
        }>;
      };
      faq?: {
        results?: Array<{
          question?: string;
          answer?: string;
          url?: string;
        }>;
      };
      infobox?: {
        title?: string;
        description?: string;
        long_desc?: string;
        thumbnail?: { src?: string };
        attributes?: Array<{ label?: string; value?: string }>;
      };
    }>(webUrl.toString(), { headers, next: { revalidate: 180 } }),
    fetchJsonWithInit<{
      results?: Array<{
        title?: string;
        url?: string;
        source?: string;
        properties?: {
          url?: string;
        };
        thumbnail?: {
          src?: string;
        };
      }>;
    }>(imageUrl.toString(), { headers, next: { revalidate: 180 } }),
  ]);

  const webResults: SearchKnowledgeResult[] = [
    ...((webData?.web?.results || []).map((item) => ({
      title: item.title || query,
      description: item.description || item.profile?.long_name || "Web result",
      url: item.url || "",
      source: getUrlHostname(item.url || "") || "Brave",
      image: item.profile?.img,
      favicon: item.url ? `https://www.google.com/s2/favicons?domain=${getUrlHostname(item.url)}&sz=32` : undefined,
    }))),
    ...((webData?.discussions?.results || []).slice(0, 3).map((item) => ({
      title: item.title || query,
      description: item.description || "Discussion result",
      url: item.url || "",
      source: getUrlHostname(item.url || "") || "Discussion",
      favicon: item.url ? `https://www.google.com/s2/favicons?domain=${getUrlHostname(item.url)}&sz=32` : undefined,
    }))),
  ].filter((item) => item.url);

  const imageResults: SearchImageResult[] = ((imageData?.results || []).map((item, index) => ({
    id: `brave-${index}`,
    image: item.properties?.url || item.url || "",
    thumbnail: item.thumbnail?.src,
    title: item.title || query,
    source: item.source || getUrlHostname(item.url || "") || "Brave Images",
    url: item.url || item.properties?.url || "",
  }))).filter((item) => item.image && item.url);

  const relatedQuestions: SearchRelatedQuestion[] = ((webData?.faq?.results || []).map((item) => ({
    question: item.question || "",
    answer: item.answer || undefined,
    url: item.url || undefined,
    source: "Brave",
  }))).filter((item) => item.question);

  const infobox = webData?.infobox;
  const entityProfile = infobox?.title ? {
    name: infobox.title,
    subtitle: infobox.description || "Public figure",
    summary: infobox.long_desc || infobox.description || "",
    image: infobox.thumbnail?.src,
    source: "Brave Search",
    facts: (infobox.attributes || [])
      .filter((attribute) => attribute.label && attribute.value)
      .slice(0, 8)
      .map((attribute) => ({ label: attribute.label!, value: attribute.value! })),
  } : undefined;

  return { webResults, imageResults, relatedQuestions, entityProfile };
}

async function searchTavily(query: string): Promise<SearchProviderPayload> {
  if (!TAVILY_API_KEY) {
    return { webResults: [], imageResults: [], relatedQuestions: [] };
  }

  const data = await fetchJsonWithInit<{
    answer?: string;
    results?: Array<{
      title?: string;
      url?: string;
      content?: string;
    }>;
    images?: string[];
  }>("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: TAVILY_API_KEY,
      query,
      search_depth: "advanced",
      include_answer: true,
      include_images: true,
      max_results: 8,
    }),
    next: { revalidate: 180 },
  });

  const webResults = ((data?.results || []).map((item) => ({
    title: item.title || query,
    description: item.content || "Web result",
    url: item.url || "",
    source: getUrlHostname(item.url || "") || "Tavily",
    favicon: item.url ? `https://www.google.com/s2/favicons?domain=${getUrlHostname(item.url)}&sz=32` : undefined,
  }))).filter((item) => item.url);

  const imageResults = (data?.images || []).map((image, index) => ({
    id: `tavily-${index}`,
    image,
    thumbnail: image,
    title: query,
    source: "Tavily",
    url: image,
  }));

  return {
    webResults,
    imageResults,
    relatedQuestions: [],
    answer: data?.answer,
  };
}

async function searchSerpApi(query: string): Promise<SearchProviderPayload> {
  if (!SERPAPI_API_KEY) {
    return { webResults: [], imageResults: [], relatedQuestions: [] };
  }

  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google");
  url.searchParams.set("q", query);
  url.searchParams.set("api_key", SERPAPI_API_KEY);
  url.searchParams.set("hl", "en");
  url.searchParams.set("gl", "us");

  const data = await fetchJsonWithInit<{
    organic_results?: Array<{
      title?: string;
      link?: string;
      snippet?: string;
      thumbnail?: string;
    }>;
    inline_images?: Array<{
      original?: string;
      thumbnail?: string;
      source?: string;
      title?: string;
      link?: string;
    }>;
    related_questions?: Array<{
      question?: string;
      snippet?: string;
      link?: string;
    }>;
    knowledge_graph?: {
      title?: string;
      type?: string;
      description?: string;
      image?: string;
      source?: { name?: string; link?: string };
      born?: string;
      spouse?: string;
      children?: string;
      parents?: string;
      profiles?: Array<{ name?: string; link?: string }>;
    };
  }>(url.toString(), { next: { revalidate: 180 } });

  const webResults = ((data?.organic_results || []).map((item) => ({
    title: item.title || query,
    description: item.snippet || "Web result",
    url: item.link || "",
    source: getUrlHostname(item.link || "") || "Google",
    image: item.thumbnail,
    favicon: item.link ? `https://www.google.com/s2/favicons?domain=${getUrlHostname(item.link)}&sz=32` : undefined,
  }))).filter((item) => item.url);

  const imageResults = ((data?.inline_images || []).map((item, index) => ({
    id: `serpapi-${index}`,
    image: item.original || item.thumbnail || "",
    thumbnail: item.thumbnail || item.original,
    title: item.title || query,
    source: item.source || "Google Images",
    url: item.link || item.original || "",
  }))).filter((item) => item.image && item.url);

  const relatedQuestions = ((data?.related_questions || []).map((item) => ({
    question: item.question || "",
    answer: item.snippet || undefined,
    url: item.link || undefined,
    source: "Google",
  }))).filter((item) => item.question);

  const graph = data?.knowledge_graph;
  const entityProfile = graph?.title ? {
    name: graph.title,
    subtitle: graph.type || "Public figure",
    summary: graph.description || "",
    image: graph.image,
    source: graph.source?.name || "Google Knowledge Graph",
    facts: [
      graph.born ? { label: "Born", value: graph.born } : null,
      graph.spouse ? { label: "Spouse", value: graph.spouse } : null,
      graph.children ? { label: "Children", value: graph.children } : null,
      graph.parents ? { label: "Parents", value: graph.parents } : null,
    ].filter((item): item is SearchEntityFact => Boolean(item)),
    profiles: (graph.profiles || [])
      .filter((profile) => profile.name && profile.link)
      .map((profile) => ({
        label: profile.name!,
        url: profile.link!,
        source: profile.name!,
      })),
  } : undefined;

  return { webResults, imageResults, relatedQuestions, entityProfile };
}

function mergeEntityProfiles(
  baseProfile: SearchEntityProfile | undefined,
  providerProfiles: Array<Partial<SearchEntityProfile> | undefined>,
): SearchEntityProfile | undefined {
  const firstProvider = providerProfiles.find((profile) => profile?.name || profile?.summary || profile?.facts?.length);
  if (!baseProfile && !firstProvider) return undefined;

  const mergedFacts = [
    ...(firstProvider?.facts || []),
    ...(baseProfile?.facts || []),
  ].filter((fact): fact is SearchEntityFact => Boolean(fact?.label && fact?.value));

  const mergedProfiles = [
    ...(firstProvider?.profiles || []),
    ...(baseProfile?.profiles || []),
  ].filter((profile): profile is SearchProfileLink => Boolean(profile?.label && profile?.url));

  const mergedRelations = [
    ...(baseProfile?.relatedPeople || []),
    ...(firstProvider?.relatedPeople || []),
  ].filter((relation): relation is SearchEntityRelation => Boolean(relation?.label && relation?.name));

  return {
    name: firstProvider?.name || baseProfile?.name || "Search result",
    subtitle: firstProvider?.subtitle || baseProfile?.subtitle || "Knowledge profile",
    summary: firstProvider?.summary || baseProfile?.summary || "",
    image: firstProvider?.image || baseProfile?.image,
    source: [firstProvider?.source, baseProfile?.source].filter(Boolean).join(" + ") || "Search graph",
    facts: mergedFacts,
    relatedPeople: mergedRelations,
    timeline: baseProfile?.timeline || [],
    profiles: mergedProfiles,
  };
}

function toSuggestedSearchLabel(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/^compare\s+/i, "")
    .replace(/\s*[|•·-]\s*[^|•·-]+$/, "")
    .replace(/\s+(wikipedia|instagram|facebook|youtube|official website)$/i, "")
    .trim();
}

function buildSuggestedSearches(
  query: string,
  entityProfile: SearchEntityProfile | undefined,
  researchAnswer: SearchResearchAnswer | null,
  relatedQuestions: SearchRelatedQuestion[],
  knowledgeResults: SearchKnowledgeResult[],
) {
  const suggestions: string[] = [];
  const normalizedQuery = normalizeText(query);

  const add = (value: string | undefined) => {
    const label = toSuggestedSearchLabel(value || "");
    if (!label) return;
    if (label.length < 4) return;
    if (normalizeText(label) === normalizedQuery) return;
    if (suggestions.some((item) => normalizeText(item) === normalizeText(label))) return;
    if (label.length > 80) return;
    suggestions.push(label);
  };

  for (const relation of entityProfile?.relatedPeople || []) add(relation.name);
  for (const entry of entityProfile?.timeline || []) add(entry.name);
  for (const profile of entityProfile?.profiles || []) add(`${entityProfile?.name || query} ${profile.label}`);
  for (const topic of researchAnswer?.relatedTopics || []) add(topic.text.split(/[.:-]/)[0]);
  for (const question of relatedQuestions) add(question.question);
  for (const result of knowledgeResults.filter((item) => item.source.startsWith("News")).slice(0, 4)) add(result.title.split(" - ")[0]);

  return suggestions.slice(0, 12);
}

async function fetchMapSearchResults(
  query: string,
  locationHint: SearchLocationHint,
  languageCode: string,
  options?: {
    countryCode?: string;
    boundedToViewBox?: boolean;
    limit?: number;
  },
): Promise<RankedMapResult[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", String(options?.limit || MAX_MAP_RESULTS));
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", normalizeLanguageCode(languageCode));

  const countryCode = options?.countryCode || locationHint.countryCode;
  if (countryCode) {
    url.searchParams.set("countrycodes", countryCode);
  }

  if (typeof locationHint.latitude === "number" && typeof locationHint.longitude === "number") {
    url.searchParams.set("viewbox", buildViewBox(locationHint.latitude, locationHint.longitude));
    if (options?.boundedToViewBox) {
      url.searchParams.set("bounded", "1");
    }
  }

  const items = await fetchJson<OpenStreetMapSearchItem[]>(url.toString());

  return (items || [])
    .map((item): RankedMapResult | null => {
      const latitude = Number.parseFloat(item.lat || "");
      const longitude = Number.parseFloat(item.lon || "");

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !item.display_name) {
        return null;
      }

      const title = item.name || item.display_name.split(",")[0] || query;
      const distanceKm = typeof locationHint.latitude === "number" && typeof locationHint.longitude === "number"
        ? getDistanceKm(locationHint.latitude, locationHint.longitude, latitude, longitude)
        : undefined;

      return {
        title,
        subtitle: item.display_name,
        latitude,
        longitude,
        source: "OpenStreetMap",
        openStreetMapUrl: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=14/${latitude}/${longitude}`,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
        ...(typeof distanceKm === "number" ? { distanceKm } : {}),
      };
    })
    .filter((item): item is RankedMapResult => item !== null)
    .sort((left, right) => (left.distanceKm ?? Number.POSITIVE_INFINITY) - (right.distanceKm ?? Number.POSITIVE_INFINITY));
}

async function searchMaps(
  query: string,
  locationHint: SearchLocationHint,
  languageCode: string,
): Promise<SearchMapResult[]> {
  const localResults = typeof locationHint.latitude === "number" && typeof locationHint.longitude === "number"
    ? dedupeMapResults(await fetchMapSearchResults(query, locationHint, languageCode, { boundedToViewBox: true, limit: 8 }))
    : [];

  if (localResults.length > 0) {
    return localResults.slice(0, MAX_MAP_RESULTS).map(({ distanceKm: _distanceKm, ...result }) => result);
  }

  const localizedQuery = buildLocalizedMapQuery(query, locationHint);
  const regionalResults = dedupeMapResults(await fetchMapSearchResults(localizedQuery, locationHint, languageCode, {
    countryCode: locationHint.countryCode,
    limit: 8,
  }));

  if (regionalResults.length > 0) {
    return regionalResults.slice(0, MAX_MAP_RESULTS).map(({ distanceKm: _distanceKm, ...result }) => result);
  }

  if (locationHint.countryCode) {
    const countryResults = dedupeMapResults(await fetchMapSearchResults(query, locationHint, languageCode, {
      countryCode: locationHint.countryCode,
      limit: 8,
    }));

    if (countryResults.length > 0) {
      return countryResults.slice(0, MAX_MAP_RESULTS).map(({ distanceKm: _distanceKm, ...result }) => result);
    }
  }

  return dedupeMapResults(await fetchMapSearchResults(query, locationHint, languageCode, { limit: 8 }))
    .slice(0, MAX_MAP_RESULTS)
    .map(({ distanceKm: _distanceKm, ...result }) => result);
}

type DDGTopic = {
  Text?: string;
  FirstURL?: string;
  Icon?: { URL?: string };
  Topics?: DDGTopic[];
  Name?: string;
};

async function searchDuckDuckGo(query: string): Promise<{
  answer: SearchResearchAnswer | null;
  webResults: SearchKnowledgeResult[];
}> {
  const url = new URL("https://api.duckduckgo.com/");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("no_redirect", "1");
  url.searchParams.set("skip_disambig", "1");

  const data = await fetchJson<{
    Heading?: string;
    Abstract?: string;
    AbstractURL?: string;
    AbstractSource?: string;
    Image?: string;
    Results?: { Text?: string; FirstURL?: string; Icon?: { URL?: string } }[];
    RelatedTopics?: DDGTopic[];
  }>(url.toString());

  // Flatten RelatedTopics including nested topic groups
  const allTopics: DDGTopic[] = [];
  for (const t of data?.RelatedTopics || []) {
    if (t.Topics && t.Topics.length > 0) {
      allTopics.push(...t.Topics);
    } else {
      allTopics.push(t);
    }
  }

  // Extract actual website links from RelatedTopics icon URLs
  // DuckDuckGo icons follow the pattern: https://duckduckgo.com/i/DOMAIN.ico
  const webResults: SearchKnowledgeResult[] = [];
  const seenDomains = new Set<string>();

  // First try Results (direct web results - most relevant)
  for (const r of (data?.Results || []).slice(0, 4)) {
    if (!r.Text || !r.FirstURL) continue;
    const domain = extractDomainFromDDGIcon(r.Icon?.URL || "");
    const siteDomain = domain || tryExtractDomain(r.FirstURL);
    if (siteDomain && seenDomains.has(siteDomain)) continue;
    if (siteDomain) seenDomains.add(siteDomain);
    const lines = r.Text.split(/\n|<br\s*\/?>/i);
    webResults.push({
      title: stripHtml(lines[0] || r.Text).slice(0, 80),
      description: stripHtml(lines.slice(1).join(" ") || r.Text).slice(0, 160),
      url: r.FirstURL,
      source: siteDomain || "Web",
      favicon: siteDomain ? `https://www.google.com/s2/favicons?domain=${siteDomain}&sz=32` : undefined,
    });
  }

  // Then pull from RelatedTopics
  for (const t of allTopics.slice(0, 8)) {
    if (!t.Text || !t.FirstURL) continue;
    const domain = extractDomainFromDDGIcon(t.Icon?.URL || "");
    if (!domain) continue;
    if (seenDomains.has(domain)) continue;
    seenDomains.add(domain);
    const lines = t.Text.split("\n");
    webResults.push({
      title: stripHtml(lines[0] || t.Text).slice(0, 80),
      description: stripHtml(lines.slice(1).join(" ") || t.Text).slice(0, 160),
      url: t.FirstURL,
      source: domain,
      favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
    });
  }

  const answer: SearchResearchAnswer | null = (data?.Abstract || data?.Heading) ? {
    heading: data?.Heading || query,
    abstract: data?.Abstract || "",
    url: data?.AbstractURL || "",
    source: data?.AbstractSource || "DuckDuckGo",
    image: data?.Image || undefined,
    relatedTopics: allTopics
      .filter((t): t is { Text: string; FirstURL: string } => Boolean(t.Text && t.FirstURL))
      .slice(0, 5)
      .map((t) => ({ text: stripHtml(t.Text!).slice(0, 80), url: t.FirstURL! })),
  } : null;

  return { answer, webResults };
}

function extractDomainFromDDGIcon(iconUrl: string): string {
  if (!iconUrl) return "";
  // Pattern: https://duckduckgo.com/i/mcdonalds.com.ico  →  mcdonalds.com
  const m = iconUrl.match(/\/i\/([a-z0-9][\w.-]+\.[a-z]{2,})\.(ico|png|jpg)/i);
  return m?.[1] || "";
}

function tryExtractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

async function searchDictionary(query: string): Promise<SearchDictionaryResult | null> {
  const word = query.split(/\s+/)[0]?.toLowerCase();
  if (!word || word.length < 2) return null;

  const data = await fetchJson<
    {
      word?: string;
      phonetic?: string;
      sourceUrls?: string[];
      meanings?: { partOfSpeech?: string; definitions?: { definition?: string }[] }[];
    }[]
  >(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

  const entry = data?.[0];
  if (!entry?.meanings?.length) return null;

  return {
    word: entry.word || word,
    phonetic: entry.phonetic || undefined,
    meanings: entry.meanings
      .filter((m) => m.partOfSpeech && m.definitions?.length)
      .slice(0, 3)
      .map((m) => ({
        partOfSpeech: m.partOfSpeech!,
        definitions: m.definitions!.map((d) => d.definition || "").filter(Boolean).slice(0, 2),
      })),
    sourceUrl: entry.sourceUrls?.[0],
  };
}

// ── Media Search via iTunes API ──
async function searchMedia(query: string): Promise<SearchMediaResult[]> {
  const normalizedQuery = query.toLowerCase().trim();
  // Only trigger for specific media-like queries to keep generic queries clean
  const isMediaSearch = /movie|movies|film|films|show|shows|tv|book|books|album|albums|song|songs/i.test(normalizedQuery);
  const specificMovieTitles = ["movies", "action movies", "best movies", "top movies"];

  const url = new URL("https://itunes.apple.com/search");
  
  if (specificMovieTitles.includes(normalizedQuery)) {
    // For generic "movies" query, hardcode a few popular searches to return a beautiful curated carousel
    url.searchParams.set("term", "interstellar");
    url.searchParams.set("media", "movie");
    url.searchParams.set("limit", "15");
  } else if (isMediaSearch) {
    // Strip generic words for better specific searches
    const cleanTerm = normalizedQuery.replace(/movies|movie|film|films|show|shows|tv|season/gi, "").trim();
    url.searchParams.set("term", cleanTerm || normalizedQuery);
    url.searchParams.set("limit", "15");
    if (/movie|film/i.test(normalizedQuery)) url.searchParams.set("media", "movie");
    else if (/show|tv/i.test(normalizedQuery)) url.searchParams.set("media", "tvShow");
    else if (/book/i.test(normalizedQuery)) url.searchParams.set("media", "ebook");
  } else {
    // If not a media query, just do a minimal search just in case the query IS a specific movie
    url.searchParams.set("term", normalizedQuery);
    url.searchParams.set("limit", "10");
  }

  type ItunesItem = {
    trackName?: string; collectionName?: string; artworkUrl100?: string;
    trackId?: number; collectionId?: number; primaryGenreName?: string;
    releaseDate?: string; trackViewUrl?: string; collectionViewUrl?: string;
    kind?: string; wrapperType?: string;
  };
  let data: { results: ItunesItem[] } = { results: [] };
  try {
    const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
    if (res.ok) {
      data = await res.json() as { results: ItunesItem[] };
    }
  } catch (e) {
    // ignore
  }
  const seenTitles = new Set<string>();

  return (data?.results || [])
    .map((r): SearchMediaResult | null => {
      const title = r.trackName || r.collectionName;
      if (!title || !r.artworkUrl100) return null;
      
      return {
        id: String(r.trackId || r.collectionId || Math.random()),
        title,
        subtitle: r.primaryGenreName + (r.releaseDate ? ` • ${r.releaseDate.substring(0, 4)}` : ""),
        image: r.artworkUrl100.replace("100x100bb", "600x600bb"), // Get high quality poster
        url: r.trackViewUrl || r.collectionViewUrl || "",
        type: r.kind || r.wrapperType || "Unknown",
      };
    })
    .filter((m): m is SearchMediaResult => {
      if (!m) return false;
      if (seenTitles.has(m.title.toLowerCase())) return false;
      seenTitles.add(m.title.toLowerCase());
      return true;
    })
    .slice(0, 10);
}


function dedupeKnowledgeResults(items: SearchKnowledgeResult[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = `${item.source}:${item.title.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sortKnowledgeResults(items: SearchKnowledgeResult[]) {
  return [...items].sort((left, right) => {
    const weightDelta = getKnowledgeResultWeight(right) - getKnowledgeResultWeight(left);
    if (weightDelta !== 0) return weightDelta;
    return left.title.localeCompare(right.title);
  });
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query")?.trim();
  const languageCode = normalizeLanguageCode(request.nextUrl.searchParams.get("language"));
  const locationHint: SearchLocationHint = {
    countryCode:
      request.nextUrl.searchParams.get("countryCode")?.trim()
      || request.nextUrl.searchParams.get("country")?.trim()
      || undefined,
    countryName: request.nextUrl.searchParams.get("countryName")?.trim() || undefined,
    region: request.nextUrl.searchParams.get("region")?.trim() || undefined,
    city: request.nextUrl.searchParams.get("city")?.trim() || undefined,
    latitude:
      parseCoordinate(request.nextUrl.searchParams.get("latitude"))
      ?? parseCoordinate(request.nextUrl.searchParams.get("lat")),
    longitude:
      parseCoordinate(request.nextUrl.searchParams.get("longitude"))
      ?? parseCoordinate(request.nextUrl.searchParams.get("lon")),
  };

  if (!query) {
    return NextResponse.json<WorldSearchResponse>({
      knowledgeResults: [],
      mapResults: [],
      qaResults: [],
      mediaResults: [],
      imageResults: [],
      relatedQuestions: [],
      sources: [],
      suggestedSearches: [],
    });
  }

  const [
    platformResults, wikipediaResults, wikidataData, openLibraryResults,
    mapResults, ddgData, dictionary, mediaResults, newsResults,
    braveData, tavilyData, serpApiData,
  ] = await Promise.all([
    searchPlatformIndex(query),
    searchWikipedia(query, languageCode),
    searchWikidata(query, languageCode),
    searchOpenLibrary(query),
    searchMaps(query, locationHint, languageCode),
    searchDuckDuckGo(query),
    searchDictionary(query),
    searchMedia(query),
    searchNewsDirect(query),
    searchBrave(query),
    searchTavily(query),
    searchSerpApi(query),
  ]);

  const wikidataResults = wikidataData.results;
  const entityCategory = wikidataData.topCategory;
  const providerWebResults = [
    ...serpApiData.webResults,
    ...braveData.webResults,
    ...tavilyData.webResults,
  ];
  const webResults = [...providerWebResults, ...ddgData.webResults];
  const providerRelatedQuestions = dedupeRelatedQuestions([
    ...serpApiData.relatedQuestions,
    ...braveData.relatedQuestions,
  ]);
  const providerImageResults = dedupeImageResults([
    ...serpApiData.imageResults,
    ...braveData.imageResults,
    ...tavilyData.imageResults,
  ]);
  const wikipediaImageResults = dedupeImageResults(
    wikipediaResults
      .filter((item) => item.image)
      .map((item, index) => ({
        id: `wiki-${index}`,
        image: item.image!,
        thumbnail: item.image,
        title: item.title,
        source: item.source,
        url: item.url,
      })),
  );
  const baseEntityProfile = await buildEntityProfile(
    wikidataData.topEntityId,
    query,
    languageCode,
    wikipediaResults,
  );
  const entityProfile = mergeEntityProfiles(baseEntityProfile, [
    serpApiData.entityProfile,
    braveData.entityProfile,
  ]);
  const profileKnowledgeResults = entityProfile
    ? buildProfileKnowledgeResults(entityProfile.profiles, entityProfile.name)
    : [];
  const researchAnswer = ddgData.answer || (tavilyData.answer ? {
    heading: entityProfile?.name || query,
    abstract: tavilyData.answer,
    url: profileKnowledgeResults[0]?.url || "",
    source: "Tavily",
    image: entityProfile?.image,
    relatedTopics: providerRelatedQuestions.slice(0, 5).map((item) => ({
      text: item.question,
      url: item.url || "",
    })).filter((item) => item.url),
  } : null);

  const sources: string[] = [];
  if (platformResults.length > 0) sources.push("Platform Index");
  if (webResults.length > 0) sources.push("Web");
  if (entityProfile) sources.push("Entity Graph");
  if (providerImageResults.length > 0 || wikipediaImageResults.length > 0) sources.push("Images");
  if (providerRelatedQuestions.length > 0) sources.push("Questions");
  sources.push("Knowledge Base");
  if (researchAnswer) sources.push("Facts");
  if (dictionary) sources.push("Dictionary");
  if (mapResults.length > 0) sources.push("Places");
  if (newsResults.length > 0) sources.push("News");
  const suggestedSearches = buildSuggestedSearches(
    query,
    entityProfile,
    researchAnswer,
    providerRelatedQuestions,
    dedupeKnowledgeResults([
      ...newsResults,
      ...profileKnowledgeResults,
      ...webResults,
      ...wikipediaResults,
    ]),
  );

  return NextResponse.json<WorldSearchResponse>({
    knowledgeResults: sortKnowledgeResults(dedupeKnowledgeResults([
      ...platformResults,      // our own crawled index — shown first
      ...profileKnowledgeResults,
      ...webResults,
      ...newsResults,
      ...wikipediaResults,
      ...wikidataResults,
      ...openLibraryResults,
    ])),
    mapResults,
    researchAnswer: researchAnswer ?? undefined,
    dictionary: dictionary ?? undefined,
    qaResults: [],
    mediaResults,
    imageResults: dedupeImageResults([
      ...(entityProfile?.image ? [{
        id: "entity-primary",
        image: entityProfile.image,
        thumbnail: entityProfile.image,
        title: entityProfile.name,
        source: entityProfile.source,
        url: profileKnowledgeResults[0]?.url || wikipediaResults[0]?.url || entityProfile.image,
      }] : []),
      ...providerImageResults,
      ...wikipediaImageResults,
    ]).slice(0, 10),
    relatedQuestions: providerRelatedQuestions.slice(0, 8),
    sources,
    entityCategory,
    entityProfile,
    suggestedSearches,
  });
}
