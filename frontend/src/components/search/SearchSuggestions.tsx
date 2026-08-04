"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Clock3, ExternalLink, Globe, Search, Sparkles, TrendingUp, User } from "lucide-react";
import { faviconUrl } from "@/lib/search-discovery";
import { getPopularSiteSuggestions, loadRecentSearches, recordVisitedSite, saveRecentSearch } from "@/lib/search-history";

type SuggestionGroup = "recent" | "popular" | "books" | "people" | "posts" | "web";

type Suggestion = {
  label: string;
  description?: string;
  url?: string;
  type: "entity" | "query" | "history" | "book" | "post" | "user";
  image?: string;
  category?: string;
  meta?: string;
  group?: SuggestionGroup;
};

interface SearchSuggestionsProps {
  query: string;
  visible: boolean;
  onSelect: (value: string) => void;
  onNavigate: (url: string) => void;
  onClose: () => void;
}

function normalizeText(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchesQuery(item: { label?: string; description?: string; category?: string }, query: string) {
  if (!query) return true;
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return true;

  return [item.label, item.description, item.category]
    .filter((value): value is string => Boolean(value))
    .some((value) => normalizeText(value).includes(normalizedQuery));
}

function dedupeSuggestions(items: Suggestion[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = item.url
      ? `url:${item.url.toLowerCase()}`
      : `label:${item.type}:${normalizeText(item.label)}`;

    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function mapRemoteGroup(item: Suggestion): SuggestionGroup {
  if (item.type === "book") return "books";
  if (item.type === "user") return "people";
  if (item.type === "post") return "posts";
  return "web";
}

function SuggestionIcon({ item }: { item: Suggestion }) {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt=""
        className="h-9 w-9 rounded-xl object-cover flex-shrink-0 bg-white/5"
        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
      />
    );
  }
  if (item.type === "history" || item.group === "recent") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-400">
        <Clock3 size={15} />
      </div>
    );
  }
  if (item.group === "popular") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-300">
        <Sparkles size={15} />
      </div>
    );
  }
  if (item.type === "book") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
        <BookOpen size={16} />
      </div>
    );
  }
  if (item.type === "user") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
        <User size={16} />
      </div>
    );
  }
  if (item.type === "post") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-300">
        <TrendingUp size={16} />
      </div>
    );
  }
  if (item.type === "query") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-400">
        <Search size={15} />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
      <Globe size={15} />
    </div>
  );
}

function CategoryBadge({ category }: { category?: string }) {
  if (!category) return null;
  const colors: Record<string, string> = {
    Book: "bg-amber-500/20 text-amber-300",
    Post: "bg-green-500/20 text-green-300",
    Person: "bg-blue-500/20 text-blue-300",
    Site: "bg-purple-500/20 text-purple-300",
    Web: "bg-slate-500/20 text-slate-400",
    Search: "bg-white/10 text-slate-400",
    Recent: "bg-white/[0.08] text-slate-300",
    Popular: "bg-fuchsia-500/20 text-fuchsia-200",
    Visited: "bg-cyan-500/20 text-cyan-200",
  };
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${colors[category] || "bg-white/10 text-slate-400"}`}>
      {category}
    </span>
  );
}

export default function SearchSuggestions({ query, visible, onSelect, onNavigate, onClose }: SearchSuggestionsProps) {
  const [remoteSuggestions, setRemoteSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSuggestions, setRecentSuggestions] = useState<Suggestion[]>([]);
  const [popularSuggestions, setPopularSuggestions] = useState<Suggestion[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!visible) {
      setRecentSuggestions([]);
      setPopularSuggestions([]);
      return;
    }

    const refreshLocalSuggestions = () => {
      setRecentSuggestions(
        loadRecentSearches()
          .filter((item) => matchesQuery({ label: item.query }, trimmedQuery))
          .map((item) => ({
            label: item.query,
            type: "history" as const,
            category: "Recent",
            meta: item.count > 1 ? `${item.count} searches` : "Recent search",
            group: "recent" as const,
          })),
      );

      setPopularSuggestions(
        getPopularSiteSuggestions(6)
          .filter((item) => matchesQuery(item, trimmedQuery))
          .map((item) => ({
            label: item.label,
            description: item.description,
            url: item.url,
            image: item.image || (item.domain ? faviconUrl(item.domain, 64) : undefined),
            type: "entity" as const,
            category: item.count > 0 ? "Visited" : "Popular",
            meta: item.count > 1 ? `${item.count} visits` : item.count === 1 ? "Visited recently" : "Popular shortcut",
            group: "popular" as const,
          })),
      );
    };

    refreshLocalSuggestions();
    window.addEventListener("focus", refreshLocalSuggestions);
    return () => window.removeEventListener("focus", refreshLocalSuggestions);
  }, [trimmedQuery, visible]);

  useEffect(() => {
    if (!visible || trimmedQuery.length < 2) {
      setRemoteSuggestions([]);
      setActiveIndex(-1);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      fetch(`/api/search-suggestions?q=${encodeURIComponent(trimmedQuery)}`, { signal: controller.signal })
        .then((r) => r.json() as Promise<Suggestion[]>)
        .then((data) => {
          if (!controller.signal.aborted) {
            setRemoteSuggestions(data.map((item) => ({ ...item, group: mapRemoteGroup(item) })));
            setActiveIndex(-1);
          }
        })
        .catch(() => {});
    }, 150);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [trimmedQuery, visible]);

  const suggestions = useMemo(
    () => dedupeSuggestions([
      ...recentSuggestions,
      ...popularSuggestions,
      ...remoteSuggestions,
    ]),
    [popularSuggestions, recentSuggestions, remoteSuggestions],
  );

  useEffect(() => {
    if (activeIndex < suggestions.length) return;
    setActiveIndex(suggestions.length > 0 ? 0 : -1);
  }, [activeIndex, suggestions.length]);

  useEffect(() => {
    if (!visible) return;

    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onClose();
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [visible, onClose]);

  const handleChooseItem = useCallback((item: Suggestion) => {
    if (item.type === "history" || item.type === "query") {
      saveRecentSearch(item.label);
    }

    if (item.url) {
      recordVisitedSite({
        label: item.label,
        description: item.description,
        url: item.url,
        image: item.image,
        category: item.category,
      });
      onNavigate(item.url);
      return;
    }

    onSelect(item.label);
  }, [onNavigate, onSelect]);

  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!suggestions.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((previous) => (previous + 1) % suggestions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((previous) => (previous <= 0 ? suggestions.length - 1 : previous - 1));
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        const item = suggestions[activeIndex];
        handleChooseItem(item);
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, handleChooseItem, onClose, suggestions, visible]);

  if (!visible || suggestions.length === 0) return null;

  const recent = suggestions.filter((item) => item.group === "recent");
  const popular = suggestions.filter((item) => item.group === "popular");
  const books = suggestions.filter((item) => item.group === "books");
  const people = suggestions.filter((item) => item.group === "people");
  const posts = suggestions.filter((item) => item.group === "posts");
  const web = suggestions.filter((item) => item.group === "web");

  const renderItem = (item: Suggestion, globalIndex: number) => (
    <button
      key={`${item.group || item.type}-${item.label}-${globalIndex}`}
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        handleChooseItem(item);
      }}
      onMouseEnter={() => setActiveIndex(globalIndex)}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
        activeIndex === globalIndex ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"
      }`}
    >
      <SuggestionIcon item={item} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`truncate text-sm font-medium ${activeIndex === globalIndex ? "text-white" : "text-gray-200"}`}>
            {item.label}
          </p>
          <CategoryBadge category={item.category} />
        </div>
        {item.description && (
          <p className="truncate text-xs text-slate-500 mt-0.5">{item.description}</p>
        )}
        {item.meta && (
          <p className="truncate text-xs text-amber-400/80 mt-0.5">{item.meta}</p>
        )}
      </div>
      {item.url && (
        <ExternalLink size={13} className="shrink-0 text-slate-600" />
      )}
    </button>
  );

  let globalIndex = 0;
  const sections: React.ReactNode[] = [];

  const appendSection = (key: SuggestionGroup, title: string, items: Suggestion[]) => {
    if (items.length === 0) return;
    sections.push(
      <div key={key}>
        <p className="px-4 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">{title}</p>
        {items.map((item) => renderItem(item, globalIndex++))}
      </div>,
    );
  };

  appendSection("recent", "Recent Searches", recent);
  appendSection("popular", trimmedQuery ? "Popular Matches" : "Popular Sites", popular);
  appendSection("books", "Books", books);
  appendSection("people", "People", people);
  appendSection("posts", "Posts", posts);
  appendSection("web", recent.length > 0 || popular.length > 0 || books.length > 0 || people.length > 0 || posts.length > 0 ? "Web Suggestions" : "Suggestions", web);

  return (
    <div
      ref={containerRef}
      className="absolute left-0 right-0 top-full z-[100] mt-2 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#08081a]/96 shadow-[0_24px_64px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
    >
      <div className="max-h-[480px] overflow-y-auto py-1.5">
        {sections}
      </div>
      <div className="border-t border-white/[0.05] px-4 py-2 flex items-center justify-between">
        <span className="text-[10px] text-slate-600">
          {trimmedQuery ? "Smart suggestions from history + search index" : "Recent searches and popular shortcuts"}
        </span>
        <span className="text-[10px] text-slate-600">up/down navigate · enter select · esc close</span>
      </div>
    </div>
  );
}
