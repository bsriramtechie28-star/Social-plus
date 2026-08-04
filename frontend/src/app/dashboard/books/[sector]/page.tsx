"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Star, ShoppingCart, Loader2, Check, Search } from "lucide-react";
import { api } from "@/lib/api";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { getBookCoverUrl } from "@/lib/storefront-media";
import type { Book } from "@/lib/types";

const SECTOR_META: Record<string, { name: string; image: string }> = {
  technology: { name: "Technology", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=300&fit=crop" },
  "ai-ml": { name: "AI & Machine Learning", image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&h=300&fit=crop" },
  "data-science": { name: "Data Science", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=300&fit=crop" },
  "web-development": { name: "Web Development", image: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&h=300&fit=crop" },
  "mobile-development": { name: "Mobile Development", image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=300&fit=crop" },
  "cloud-computing": { name: "Cloud Computing", image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&h=300&fit=crop" },
  cybersecurity: { name: "Cybersecurity", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=300&fit=crop" },
  blockchain: { name: "Blockchain", image: "https://images.unsplash.com/photo-1639762681057-408e52192e55?w=800&h=300&fit=crop" },
  "game-development": { name: "Game Development", image: "https://images.unsplash.com/photo-1556438064-2d7646166914?w=800&h=300&fit=crop" },
  "business-finance": { name: "Business & Finance", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=300&fit=crop" },
  marketing: { name: "Marketing", image: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=800&h=300&fit=crop" },
  "design-ux": { name: "Design & UX", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=300&fit=crop" },
  psychology: { name: "Psychology", image: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&h=300&fit=crop" },
  "health-medicine": { name: "Health & Medicine", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=300&fit=crop" },
  science: { name: "Science", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=300&fit=crop" },
  mathematics: { name: "Mathematics", image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=300&fit=crop" },
  engineering: { name: "Engineering", image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=300&fit=crop" },
  "law-policy": { name: "Law & Policy", image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=300&fit=crop" },
  education: { name: "Education", image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=300&fit=crop" },
  literature: { name: "Literature", image: "https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=800&h=300&fit=crop" },
  environment: { name: "Environment", image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=300&fit=crop" },
  "space-astronomy": { name: "Space & Astronomy", image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&h=300&fit=crop" },
  "real-estate": { name: "Real Estate", image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=300&fit=crop" },
  "food-nutrition": { name: "Food & Nutrition", image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=300&fit=crop" },
  "fitness-sports": { name: "Fitness & Sports", image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=300&fit=crop" },
  "music-audio": { name: "Music & Audio", image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=300&fit=crop" },
  photography: { name: "Photography", image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=300&fit=crop" },
  "travel-culture": { name: "Travel & Culture", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=300&fit=crop" },
  "self-help": { name: "Self-Help", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=300&fit=crop" },
  "product-management": { name: "Product Management", image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=300&fit=crop" },
};

export default function SectorBooksPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector: slug } = use(params);
  const sector = SECTOR_META[slug];
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    api.get<Book[]>(`/books/?sector=${slug}&limit=150`)
      .then(setBooks)
      .catch(() => {})
      .finally(() => setLoading(false));
    api.get<{ id: number }[]>("/cart/")
      .then((items) => setCartCount(items.length))
      .catch(() => {});
  }, [slug]);

  const filteredBooks = books.filter((book) => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    if (!normalizedSearch) return true;
    const haystack = `${book.title} ${book.author} ${book.description || ""}`.toLowerCase();
    return haystack.includes(normalizedSearch);
  });

  if (!sector) {
    return (
      <div className="min-h-screen bg-[#0a0a12] text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Sector Not Found</h1>
          <Link href="/dashboard/books" className="text-purple-400 hover:text-purple-300">Browse all sectors</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Hero Header with real image */}
      <div className="relative h-56 overflow-hidden">
        <img src={sector.image} alt={sector.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0a0a12]" />
        <div className="relative max-w-6xl mx-auto px-6 pt-6 pb-8 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AppBackButton
                fallbackHref="/dashboard/books"
                className="rounded-lg bg-black/30 p-2 backdrop-blur-sm transition-colors hover:bg-black/50"
              >
                <ArrowLeft size={18} className="text-white" />
              </AppBackButton>
              <Link href="/dashboard" className="text-sm text-white/70 hover:text-white transition-colors">Dashboard</Link>
              <span className="text-white/40">/</span>
              <Link href="/dashboard/books" className="text-sm text-white/70 hover:text-white transition-colors">Shop Books</Link>
            </div>
            <Link href="/dashboard/cart" className="relative p-2.5 bg-black/30 hover:bg-black/50 rounded-lg transition-colors backdrop-blur-sm">
              <ShoppingCart size={18} className="text-white" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white leading-none">{cartCount}</span>
              )}
            </Link>
          </div>
          <div>
            <h1 className="text-3xl font-bold drop-shadow-lg">{sector.name}</h1>
            <p className="text-white/70 mt-1">{filteredBooks.length} books available</p>
          </div>
        </div>
      </div>

      {/* Books Grid */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search inside ${sector.name}...`}
              className="w-full rounded-2xl border border-white/10 bg-[#090916] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/25"
            />
          </label>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-purple-500" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 stagger-children">
            {filteredBooks.map((book, _bookIdx) => {
              const price = (book.price_cents / 100).toFixed(2);
              const isAdding = addingId === book.id;
              const isAdded = addedIds.has(book.id);

              const handleAddToCart = async (e: React.MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                if (isAdding || isAdded) return;
                setAddingId(book.id);
                try {
                  await api.post("/cart/", { book_id: book.id, quantity: 1 });
                  setAddedIds((prev) => new Set(prev).add(book.id));
                  setCartCount((c) => c + 1);
                } catch {}
                setAddingId(null);
              };

              return (
                <div key={book.id} className="group cursor-default" style={{ "--i": _bookIdx } as React.CSSProperties}>
                  {/* Book Cover */}
                  <div className="ios-card relative aspect-[3/4] rounded-xl overflow-hidden mb-3 border border-white/[0.06] group-hover:border-purple-500/30 transition-all shadow-lg bg-[#1a1a28]">
                    <img
                      src={getBookCoverUrl(book)}
                      alt={book.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const t = e.target as HTMLImageElement;
                        t.style.display = "none";
                        if (!t.parentElement!.querySelector(".cover-fallback")) {
                          t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-4", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                          const s = document.createElement("span");
                          s.className = "cover-fallback text-center text-sm text-gray-300 font-semibold leading-tight";
                          s.textContent = book.title;
                          t.parentElement!.appendChild(s);
                        }
                      }}
                      onLoad={(e) => {
                        const t = e.target as HTMLImageElement;
                        if (t.naturalWidth < 10 || t.naturalHeight < 10) {
                          t.dispatchEvent(new Event("error"));
                        }
                      }}
                    />
                    {/* Hover overlay with Add to Cart */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-3 gap-2">
                      <p className="text-[10px] text-gray-300 text-center line-clamp-2">{book.description}</p>
                      <button
                        onClick={handleAddToCart}
                        disabled={isAdding || isAdded}
                        className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                          isAdded
                            ? "bg-green-600 text-white"
                            : "bg-purple-600 hover:bg-purple-500 text-white"
                        }`}
                      >
                        {isAdding ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : isAdded ? (
                          <><Check size={12} /> Added</>
                        ) : (
                          <><ShoppingCart size={12} /> Add to Cart</>
                        )}
                      </button>
                    </div>
                  </div>
                  {/* Book Info */}
                  <h3 className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors line-clamp-2 leading-tight">{book.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 truncate">{book.author}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex items-center gap-1">
                      <Star size={11} className="text-yellow-500 fill-yellow-500" />
                      <span className="text-xs text-gray-400">{book.rating}</span>
                    </div>
                    <span className="text-xs font-semibold text-green-400">${price}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
