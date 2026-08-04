"use client";

import { useRef, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { saveRecentSearch } from "@/lib/search-history";
import SearchSuggestions from "./SearchSuggestions";

interface AntigravitySearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onNavigateDirect?: (url: string) => void;
  placeholder?: string;
}

export default function AntigravitySearchField({
  value,
  onChange,
  onSubmit,
  onNavigateDirect,
  placeholder = "Search the world, posts, people, books, and more",
}: AntigravitySearchFieldProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [focused, setFocused] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  return (
    <div className="order-4 w-full min-w-0 flex-1 lg:order-none relative">
      <form
        ref={formRef}
        onSubmit={(e) => {
          const trimmed = value.trim();
          if (trimmed) {
            saveRecentSearch(trimmed);
          }
          onSubmit(e);
        }}
        className={`flex rounded-full border backdrop-blur-xl transition-[border-color,box-shadow,background-color] duration-400 ${
          focused
            ? "border-purple-400/50 bg-[rgba(6,6,16,0.92)] shadow-[0_0_40px_rgba(139,92,246,0.3),0_0_80px_rgba(99,230,255,0.1)] ring-1 ring-purple-400/30"
            : "border-purple-500/25 bg-[rgba(6,6,16,0.85)] shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_20px_rgba(139,92,246,0.12)]"
        }`}
      >
        <input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setSuggestionsOpen(true);
          }}
          onFocus={() => {
            setFocused(true);
            setSuggestionsOpen(true);
          }}
          onBlur={() => setFocused(false)}
          type="search"
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm text-gray-200 outline-none placeholder:text-gray-500 caret-purple-400"
        />
        <button
          type="submit"
          className="flex w-14 shrink-0 items-center justify-center bg-transparent text-white transition hover:opacity-80"
          aria-label="Search"
        >
          <Search
            size={20}
            className={`transition-all duration-500 ${
              focused
                ? "text-purple-300 drop-shadow-[0_0_14px_rgba(139,92,246,0.9)] scale-110"
                : "text-purple-300 drop-shadow-[0_0_6px_rgba(139,92,246,0.6)]"
            }`}
          />
        </button>
      </form>

      <SearchSuggestions
        query={value}
        visible={suggestionsOpen}
        onSelect={(label) => {
          onChange(label);
          setSuggestionsOpen(false);
          setTimeout(() => formRef.current?.requestSubmit(), 0);
        }}
        onNavigate={(url) => {
          setSuggestionsOpen(false);
          if (onNavigateDirect) {
            onNavigateDirect(url);
          } else {
            window.open(url, "_blank");
          }
        }}
        onClose={() => setSuggestionsOpen(false)}
      />
    </div>
  );
}
