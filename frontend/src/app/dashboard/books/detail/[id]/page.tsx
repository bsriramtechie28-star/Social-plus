"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, Loader2, Star, ShoppingCart, Check } from "lucide-react";
import { api } from "@/lib/api";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import type { Book } from "@/lib/types";

const SECTOR_GRADIENTS: Record<string, string> = {
  "ai-ml":              "from-blue-950 to-violet-950",
  "data-science":       "from-cyan-950 to-blue-950",
  "web-development":    "from-orange-950 to-amber-950",
  "mobile-development": "from-emerald-950 to-teal-950",
  "cloud-computing":    "from-sky-950 to-indigo-950",
  "cybersecurity":      "from-red-950 to-rose-950",
  "blockchain":         "from-yellow-950 to-orange-950",
  "mathematics":        "from-violet-950 to-purple-950",
  "music-audio":        "from-pink-950 to-fuchsia-950",
  "photography":        "from-slate-800 to-zinc-900",
  "space-astronomy":    "from-indigo-950 to-slate-950",
  "literature":         "from-amber-950 to-yellow-950",
  "product-management": "from-teal-950 to-emerald-950",
  "fitness-sports":     "from-lime-950 to-green-950",
  "travel-culture":     "from-sky-950 to-blue-950",
  "business-finance":   "from-green-950 to-emerald-950",
  "engineering":        "from-slate-900 to-gray-950",
  "health-medicine":    "from-rose-950 to-red-950",
  "science":            "from-cyan-950 to-teal-950",
  "education":          "from-amber-950 to-orange-950",
  "law-policy":         "from-slate-800 to-zinc-950",
  "psychology":         "from-purple-950 to-fuchsia-950",
  "design-ux":          "from-pink-950 to-rose-950",
  "real-estate":        "from-stone-800 to-amber-950",
  "game-development":   "from-violet-950 to-indigo-950",
  "food-nutrition":     "from-orange-950 to-red-950",
  "self-help":          "from-yellow-950 to-lime-950",
  "marketing":          "from-red-950 to-orange-950",
  "environment":        "from-green-950 to-emerald-950",
};

async function fetchOpenLibraryDescription(title: string, author: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(`${title} ${author}`);
    const res = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=1&fields=key,first_sentence`);
    if (!res.ok) return null;
    const data = await res.json();
    const doc = data.docs?.[0];
    if (!doc) return null;

    const sentence = doc.first_sentence?.value ?? (typeof doc.first_sentence === "string" ? doc.first_sentence : null);
    if (sentence) return sentence;

    if (doc.key) {
      const workRes = await fetch(`https://openlibrary.org${doc.key}.json`);
      if (!workRes.ok) return null;
      const work = await workRes.json();
      const desc = typeof work.description === "string"
        ? work.description
        : work.description?.value ?? null;
      return desc ?? null;
    }
  } catch {
    // network error — silent
  }
  return null;
}

export default function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [fetchedDescription, setFetchedDescription] = useState<string | null>(null);
  const [descLoading, setDescLoading] = useState(false);
  const [coverError, setCoverError] = useState(false);

  useEffect(() => {
    api.get<Book>(`/books/${id}`).then(setBook).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!book || book.description) return;
    setDescLoading(true);
    fetchOpenLibraryDescription(book.title, book.author)
      .then(setFetchedDescription)
      .finally(() => setDescLoading(false));
  }, [book]);

  const addToCart = async () => {
    if (!book || adding) return;
    setAdding(true);
    try {
      await api.post("/cart/", { book_id: book.id, quantity: 1 });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch {
      // ignore
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a12] text-white">
        <Loader2 size={32} className="animate-spin text-purple-500" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a12] text-white">
        <div className="text-center">
          <h1 className="mb-2 text-2xl font-bold">Book Not Found</h1>
          <Link href="/dashboard/books" className="text-purple-400 hover:text-purple-300">Browse all sectors</Link>
        </div>
      </div>
    );
  }

  const price = (book.price_cents / 100).toFixed(2);
  const gradient = SECTOR_GRADIENTS[book.sector] ?? "from-purple-950 to-blue-950";
  const description = book.description || fetchedDescription;

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-[#0a0a12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-4">
          <AppBackButton
            fallbackHref="/dashboard/books"
            className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
          >
            <ArrowLeft size={18} className="text-gray-400" />
          </AppBackButton>
          <div className="text-sm text-gray-400">
            <Link href="/dashboard/books" className="transition-colors hover:text-white">Shop Books</Link>
            <span className="mx-2 text-gray-600">/</span>
            <span className="capitalize text-white/70">{book.sector.replace(/-/g, " ")}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex flex-col gap-10 md:flex-row">

          {/* Cover */}
          <div className="flex-shrink-0">
            <div className="w-64 overflow-hidden rounded-2xl border border-white/[0.08] shadow-2xl">
              <div className="aspect-[3/4] bg-[#1a1a28]">
                {book.cover_url && !coverError ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="h-full w-full object-cover"
                    onError={() => setCoverError(true)}
                  />
                ) : (
                  <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${gradient} p-6`}>
                    <BookOpenCheck size={36} className="mb-4 text-white/25" />
                    <span className="text-center text-base font-bold leading-snug text-white/80">
                      {book.title}
                    </span>
                    <span className="mt-2 text-center text-sm text-white/45">{book.author}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Delivery badge */}
            <div className="mt-4 flex justify-center">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-semibold capitalize text-white/55">
                {book.delivery_type === "both" ? "Digital + Physical" : book.delivery_type}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-white/40">
              {book.sector.replace(/-/g, " ")}
            </p>
            <h1 className="text-3xl font-black leading-tight">{book.title}</h1>
            <p className="mt-2 text-lg font-semibold text-white/55">by {book.author}</p>

            {book.rating && (
              <div className="mt-3 flex items-center gap-2">
                <Star size={16} className="fill-amber-400 text-amber-400" />
                <span className="font-bold text-amber-300">{book.rating}</span>
                <span className="text-sm text-white/35">/ 5.0</span>
              </div>
            )}

            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-black text-emerald-300">${price}</span>
            </div>

            <button
              onClick={addToCart}
              disabled={adding}
              className={`mt-6 inline-flex items-center gap-3 rounded-2xl px-8 py-4 text-base font-black shadow-lg transition-all ${
                added
                  ? "bg-emerald-500 text-white shadow-emerald-500/25"
                  : "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-purple-500/25 hover:from-purple-500 hover:to-blue-500"
              } disabled:cursor-not-allowed`}
            >
              {adding ? (
                <Loader2 size={20} className="animate-spin" />
              ) : added ? (
                <Check size={20} />
              ) : (
                <ShoppingCart size={20} />
              )}
              {added ? "Added to Cart!" : "Add to Cart"}
            </button>

            <div className="mt-3">
              <Link href="/dashboard/cart" className="text-sm text-purple-400 transition-colors hover:text-purple-300">
                View Cart &rarr;
              </Link>
            </div>

            {/* Description */}
            <div className="mt-10 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6">
              <h2 className="mb-3 text-sm font-black uppercase tracking-widest text-white/40">About this book</h2>
              {descLoading ? (
                <div className="flex items-center gap-2 text-sm text-white/40">
                  <Loader2 size={14} className="animate-spin" />
                  Loading description…
                </div>
              ) : description ? (
                <p className="text-base leading-relaxed text-white/75">{description}</p>
              ) : (
                <p className="text-sm italic text-white/30">
                  No description available for this title. Search for it on{" "}
                  <a
                    href={`https://openlibrary.org/search?q=${encodeURIComponent(book.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 underline hover:text-purple-300"
                  >
                    Open Library
                  </a>{" "}
                  to learn more.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
