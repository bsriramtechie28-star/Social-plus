"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Loader2, Search, ShoppingBag, ShoppingCart, Star } from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { api } from "@/lib/api";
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

// Module-level cache — persists across re-renders, cleared only on page reload
const coverCache = new Map<number, string | "loading" | "none">();

function BookCover({ book }: { book: Book }) {
  const [dynamicUrl, setDynamicUrl] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const coverUrl = book.cover_url || dynamicUrl;
  const gradient = SECTOR_GRADIENTS[book.sector] ?? "from-purple-950 to-blue-950";

  useEffect(() => {
    if (book.cover_url) return; // DB already has a cover

    const cached = coverCache.get(book.id);
    if (cached === "none") return;
    if (cached && cached !== "loading") { setDynamicUrl(cached); return; }
    if (cached === "loading") return;

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || coverCache.has(book.id)) return;
        observer.disconnect();
        coverCache.set(book.id, "loading");

        const tryFetchCover = async (): Promise<string | null> => {
          // 1st: Google Books
          try {
            const q = encodeURIComponent(`intitle:${book.title}`);
            const r = await fetch(
              `https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=1&fields=items/volumeInfo/imageLinks`,
              { signal: AbortSignal.timeout(6000) },
            );
            if (r.ok) {
              const data = await r.json();
              const links = data?.items?.[0]?.volumeInfo?.imageLinks ?? {};
              const url: string = (links.thumbnail || links.smallThumbnail || "").replace("http://", "https://");
              if (url) return url;
            }
          } catch { /* fall through */ }

          // 2nd: Open Library cover by title (browser has no SSL issues)
          try {
            const t = encodeURIComponent(book.title);
            const olUrl = `https://covers.openlibrary.org/b/title/${t}-M.jpg`;
            const r = await fetch(olUrl, { signal: AbortSignal.timeout(5000) });
            // OL returns 200 even for "no cover" — check content-type & size
            if (r.ok && r.headers.get("content-type")?.startsWith("image")) {
              const blob = await r.blob();
              if (blob.size > 2000) return olUrl; // tiny (<2 KB) = blank placeholder
            }
          } catch { /* fall through */ }

          return null;
        };

        tryFetchCover().then((url) => {
          if (url) { coverCache.set(book.id, url); setDynamicUrl(url); }
          else coverCache.set(book.id, "none");
        });
      },
      { rootMargin: "300px" }, // start loading before the card is fully visible
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [book.id, book.title, book.cover_url]);

  return (
    <div ref={containerRef} className="h-full w-full">
      {coverUrl && !imgFailed ? (
        <img
          src={coverUrl}
          alt={book.title}
          className="h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        /* Book-spine style placeholder */
        <div className={`relative flex h-full w-full bg-gradient-to-b ${gradient} overflow-hidden`}>
          {/* Left spine strip */}
          <div className="w-5 flex-shrink-0 bg-black/30" />
          {/* Main cover area */}
          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 mb-3">
                {book.sector.replace(/-/g, " ")}
              </p>
              <h3 className="text-sm font-black leading-snug text-white/90 line-clamp-6">
                {book.title}
              </h3>
            </div>
            <p className="text-xs font-semibold text-white/45 line-clamp-2">{book.author}</p>
          </div>
          {/* Subtle shine overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.06]" />
        </div>
      )}
    </div>
  );
}

const BOOK_SECTORS = [
  { name: "Technology", slug: "technology" },
  { name: "AI & Machine Learning", slug: "ai-ml" },
  { name: "Data Science", slug: "data-science" },
  { name: "Web Development", slug: "web-development" },
  { name: "Mobile Development", slug: "mobile-development" },
  { name: "Cloud Computing", slug: "cloud-computing" },
  { name: "Cybersecurity", slug: "cybersecurity" },
  { name: "Blockchain", slug: "blockchain" },
  { name: "Game Development", slug: "game-development" },
  { name: "Business & Finance", slug: "business-finance" },
  { name: "Marketing", slug: "marketing" },
  { name: "Design & UX", slug: "design-ux" },
  { name: "Psychology", slug: "psychology" },
  { name: "Health & Medicine", slug: "health-medicine" },
  { name: "Science", slug: "science" },
  { name: "Mathematics", slug: "mathematics" },
  { name: "Engineering", slug: "engineering" },
  { name: "Law & Policy", slug: "law-policy" },
  { name: "Education", slug: "education" },
  { name: "Literature", slug: "literature" },
  { name: "Environment", slug: "environment" },
  { name: "Space & Astronomy", slug: "space-astronomy" },
  { name: "Real Estate", slug: "real-estate" },
  { name: "Food & Nutrition", slug: "food-nutrition" },
  { name: "Fitness & Sports", slug: "fitness-sports" },
  { name: "Music & Audio", slug: "music-audio" },
  { name: "Photography", slug: "photography" },
  { name: "Travel & Culture", slug: "travel-culture" },
  { name: "Self-Help", slug: "self-help" },
  { name: "Product Management", slug: "product-management" },
];

export default function AllBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState("all");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.get<Book[]>("/books/?limit=6000"),
      api.get<{ id: number }[]>("/cart/").catch(() => []),
    ])
      .then(([items, cartItems]) => {
        if (cancelled) return;
        setBooks(items);
        setCartCount(cartItems.length);
      })
      .catch(() => {
        if (cancelled) return;
        setBooks([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBooks = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return books.filter((book) => {
      if (selectedSector !== "all" && book.sector !== selectedSector) return false;
      if (!normalizedSearch) return true;

      const haystack = `${book.title} ${book.author} ${book.description || ""} ${book.sector}`.toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [books, searchQuery, selectedSector]);

  const handleAddToCart = async (bookId: number) => {
    if (addingId === bookId || addedIds.has(bookId)) return;
    setAddingId(bookId);

    try {
      await api.post("/cart/", { book_id: bookId, quantity: 1 });
      setAddedIds((current) => new Set(current).add(bookId));
      setCartCount((current) => current + 1);
    } catch {
      // shared API client handles auth redirect if needed
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-[#0a0a12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <AppBackButton
              fallbackHref="/dashboard"
              className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
              iconClassName="text-gray-400"
            />
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600">
                <ShoppingBag size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Book Marketplace</h1>
                <p className="text-xs text-gray-500">Browse a wider catalog across software, business, science, design, and more.</p>
              </div>
            </div>
          </div>

          <Link href="/dashboard/cart" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold transition hover:bg-white/[0.08]">
            <ShoppingCart size={16} />
            Cart {cartCount > 0 ? `(${cartCount})` : ""}
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_16rem]">
            <label className="relative block">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by title, author, topic, or sector..."
                className="w-full rounded-2xl border border-white/10 bg-[#090916] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/25"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-white/45">Sector</span>
              <select
                value={selectedSector}
                onChange={(event) => setSelectedSector(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#090916] px-4 py-3 text-sm text-white outline-none transition focus:border-white/25"
              >
                <option value="all">All sectors</option>
                {BOOK_SECTORS.map((sector) => (
                  <option key={sector.slug} value={sector.slug}>
                    {sector.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedSector("all")}
              className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                selectedSector === "all"
                  ? "bg-white text-slate-950"
                  : "border border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]"
              }`}
            >
              All sectors
            </button>
            {BOOK_SECTORS.map((sector) => (
              <button
                key={sector.slug}
                type="button"
                onClick={() => setSelectedSector(sector.slug)}
                className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
                  selectedSector === sector.slug
                    ? "bg-white text-slate-950"
                    : "border border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08]"
                }`}
              >
                {sector.name}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black text-white">{filteredBooks.length} books</p>
              <p className="text-xs text-white/45">A broader shelf for buying directly from your platform.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedSector("all");
              }}
              className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/[0.08]"
            >
              Reset filters
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 size={30} className="animate-spin text-purple-400" />
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <h2 className="text-2xl font-black">No books match those filters.</h2>
            <p className="mt-2 text-sm text-white/55">Try another sector or broaden the search terms.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {filteredBooks.map((book) => {
              const isAdding = addingId === book.id;
              const isAdded = addedIds.has(book.id);
              return (
                <article key={book.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_20px_50px_rgba(0,0,0,0.24)]">
                  <Link href={`/dashboard/books/detail/${book.id}`} className="block">
                    <div className="aspect-[3/4] overflow-hidden bg-[#131320]">
                      <BookCover book={book} />
                    </div>
                  </Link>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-white/45">
                          {book.sector.replace(/-/g, " ")}
                        </p>
                        <h2 className="mt-2 line-clamp-2 text-lg font-black leading-6">{book.title}</h2>
                        <p className="mt-1 text-sm font-semibold text-white/55">{book.author}</p>
                      </div>
                      <div className="flex items-center gap-1 rounded-full bg-white/8 px-2.5 py-1 text-xs font-bold text-amber-300">
                        <Star size={12} className="fill-amber-300" />
                        {book.rating || "4.7"}
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-white/70">{book.description}</p>

                    <div className="mt-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-black text-emerald-300">${(book.price_cents / 100).toFixed(2)}</p>
                        <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-white/45">
                          <BookOpen size={12} />
                          {book.delivery_type === "both" ? "Digital + physical" : book.delivery_type}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleAddToCart(book.id)}
                        disabled={isAdding || isAdded}
                        className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-black transition ${
                          isAdded
                            ? "bg-emerald-500 text-white"
                            : "bg-white text-slate-950 hover:bg-white/90"
                        } disabled:cursor-not-allowed`}
                      >
                        {isAdding ? <Loader2 size={15} className="animate-spin" /> : isAdded ? "Added" : "Add to cart"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
