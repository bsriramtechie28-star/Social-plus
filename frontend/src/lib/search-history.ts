import { faviconUrl, getPopularSites } from "./search-discovery";

export type RecentSearchEntry = {
  query: string;
  timestamp: number;
  count: number;
};

export type VisitedSiteEntry = {
  label: string;
  description?: string;
  url: string;
  image?: string;
  category?: string;
  domain?: string;
  count: number;
  lastVisited: number;
};

const RECENT_SEARCH_STORAGE_KEY = "socialplus:recent-searches";
const VISITED_SITE_STORAGE_KEY = "socialplus:visited-sites";
const MAX_RECENT_SEARCHES = 8;
const MAX_VISITED_SITES = 12;

function isBrowser() {
  return typeof window !== "undefined";
}

function normalizeText(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

function getAbsoluteUrl(url: string) {
  if (!isBrowser()) return "";

  try {
    return new URL(url, window.location.origin).toString();
  } catch {
    return "";
  }
}

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function loadRecentSearches() {
  const items = readStorage<RecentSearchEntry[]>(RECENT_SEARCH_STORAGE_KEY, []);
  return items
    .filter((item) => item?.query?.trim())
    .sort((left, right) => right.timestamp - left.timestamp)
    .slice(0, MAX_RECENT_SEARCHES);
}

export function saveRecentSearch(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return;

  const normalizedQuery = normalizeText(trimmed);
  const timestamp = Date.now();
  const existing = readStorage<RecentSearchEntry[]>(RECENT_SEARCH_STORAGE_KEY, []);
  const previous = existing.find((entry) => normalizeText(entry.query) === normalizedQuery);
  const next = [
    { query: trimmed, timestamp, count: (previous?.count || 0) + 1 },
    ...existing
      .filter((item) => normalizeText(item.query) !== normalizedQuery),
  ]
    .slice(0, MAX_RECENT_SEARCHES);

  writeStorage(RECENT_SEARCH_STORAGE_KEY, next);
}

export function isExternalHttpUrl(url: string) {
  const absoluteUrl = getAbsoluteUrl(url);
  if (!absoluteUrl || !isBrowser()) return false;

  try {
    const parsed = new URL(absoluteUrl);
    return ["http:", "https:"].includes(parsed.protocol) && parsed.origin !== window.location.origin;
  } catch {
    return false;
  }
}

export function recordVisitedSite(site: {
  label: string;
  url: string;
  description?: string;
  image?: string;
  category?: string;
}) {
  if (!isExternalHttpUrl(site.url)) return;

  const absoluteUrl = getAbsoluteUrl(site.url);
  if (!absoluteUrl) return;

  const timestamp = Date.now();
  const domain = getDomain(absoluteUrl);
  const existing = readStorage<VisitedSiteEntry[]>(VISITED_SITE_STORAGE_KEY, []);
  const previous = existing.find((entry) => entry.url === absoluteUrl);

  const next = [
    {
      label: site.label,
      description: site.description,
      url: absoluteUrl,
      image: site.image || (domain ? faviconUrl(domain, 64) : undefined),
      category: site.category || "Site",
      domain,
      count: (previous?.count || 0) + 1,
      lastVisited: timestamp,
    },
    ...existing.filter((entry) => entry.url !== absoluteUrl),
  ].slice(0, MAX_VISITED_SITES);

  writeStorage(VISITED_SITE_STORAGE_KEY, next);
}

export function loadVisitedSites() {
  const items = readStorage<VisitedSiteEntry[]>(VISITED_SITE_STORAGE_KEY, []);
  return items
    .filter((item) => item?.url && item?.label)
    .sort((left, right) => (right.count - left.count) || (right.lastVisited - left.lastVisited))
    .slice(0, MAX_VISITED_SITES);
}

export function getPopularSiteSuggestions(limit = 6) {
  const visited = loadVisitedSites();
  const defaults = getPopularSites()
    .map((site) => ({
      label: site.label,
      description: site.description,
      url: site.url,
      image: faviconUrl(site.domain, 64),
      category: "Popular",
      domain: site.domain,
      count: 0,
      lastVisited: 0,
    }))
    .filter((site) => !visited.some((visitedSite) => visitedSite.url === site.url));

  return [
    ...visited,
    ...defaults,
  ].slice(0, limit);
}
