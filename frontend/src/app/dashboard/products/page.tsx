"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award, Cable, Camera, Check, ChevronDown, Cpu,
  Eye, Grid3X3, HardDrive, Headphones, Images,
  Keyboard, Laptop2, LayoutList, Loader2, Monitor,
  Mouse, Package, Search, ShoppingCart, SlidersHorizontal,
  Star, Truck, Wifi, X, Zap,
} from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { api } from "@/lib/api";
import {
  getAlternateProductImage,
  getProductImageUrl,
  handleProductImageError,
} from "@/lib/storefront-media";
import type { Product } from "@/lib/types";

const CATEGORY_LABELS: Record<string, string> = {
  laptop: "Laptops", desktop: "Desktops", monitor: "Monitors",
  keyboard: "Keyboards", mouse: "Mice", dock: "Docks",
  storage: "Storage", audio: "Audio", camera: "Webcams",
  desk: "Desks", chair: "Chairs", workspace: "Workspace",
  lab: "Home Lab", networking: "Networking",
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  laptop: <Laptop2 size={14} />, desktop: <Monitor size={14} />,
  monitor: <Monitor size={14} />, keyboard: <Keyboard size={14} />,
  mouse: <Mouse size={14} />, dock: <Cable size={14} />,
  storage: <HardDrive size={14} />, audio: <Headphones size={14} />,
  camera: <Camera size={14} />, desk: <Package size={14} />,
  chair: <Package size={14} />, workspace: <Cpu size={14} />,
  lab: <Cpu size={14} />, networking: <Wifi size={14} />,
};

const PRICE_FILTERS = [
  { id: "all", label: "All Prices" },
  { id: "under-100", label: "Under $100" },
  { id: "100-500", label: "$100 – $500" },
  { id: "500-1000", label: "$500 – $1,000" },
  { id: "1000-plus", label: "$1,000+" },
] as const;

const SORT_OPTIONS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating-desc", label: "Top Rated" },
  { id: "title-asc", label: "A to Z" },
] as const;

type PriceFilterId = (typeof PRICE_FILTERS)[number]["id"];
type SortOptionId = (typeof SORT_OPTIONS)[number]["id"];
type ViewMode = "grid" | "list";

function matchesPriceFilter(priceCents: number, filterId: PriceFilterId) {
  if (filterId === "under-100") return priceCents < 10000;
  if (filterId === "100-500") return priceCents >= 10000 && priceCents <= 50000;
  if (filterId === "500-1000") return priceCents >= 50000 && priceCents <= 100000;
  if (filterId === "1000-plus") return priceCents >= 100000;
  return true;
}

function StarRating({ rating }: { rating: number }) {
  const r = Math.min(5, Math.max(0, parseFloat(String(rating)) || 4.5));
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={12}
            className={i <= Math.floor(r) ? "fill-amber-400 text-amber-400"
              : i <= Math.ceil(r) && r % 1 > 0.25 ? "fill-amber-300/60 text-amber-400"
              : "fill-zinc-700 text-zinc-700"}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-zinc-400">{r.toFixed(1)}</span>
    </div>
  );
}

function StockPill({ status }: { status: string }) {
  if (!status || status === "in_stock")
    return <span className="text-xs font-bold text-emerald-400">✓ In Stock</span>;
  if (status === "backorder")
    return <span className="text-xs font-bold text-amber-400">⏳ Backorder</span>;
  return <span className="text-xs font-bold text-rose-400">✗ Out of Stock</span>;
}

function FilterSection({ title, children, defaultOpen = true }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="py-4 border-b border-white/5 last:border-0">
      <button type="button" onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between">
        <span className="text-sm font-bold text-zinc-200">{title}</span>
        <ChevronDown size={15} className={`text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="fc"
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="mt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CardProps {
  product: Product; isAdding: boolean; isAdded: boolean; onAdd: (id: number) => void;
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};
const containerVariants = {
  hidden: {}, visible: { transition: { staggerChildren: 0.05 } },
};

function GridCard({ product, isAdding, isAdded, onAdd }: CardProps) {
  const [hovered, setHovered] = useState(false);
  const price = product.price_cents / 100;
  const primaryImg = getProductImageUrl(product);
  const altImg = getAlternateProductImage(product);

  return (
    <motion.article variants={itemVariants}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col bg-zinc-900 rounded-2xl border border-white/5 overflow-hidden
                 transition-all duration-300 hover:-translate-y-1.5 hover:border-violet-500/30 hover:shadow-2xl hover:shadow-violet-950/50">
      {product.featured && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1
                        bg-gradient-to-r from-violet-600 to-indigo-600 text-white
                        text-[9px] font-extrabold tracking-wider px-2.5 py-1 rounded-full shadow-lg shadow-violet-900/50">
          <Award size={9} /> TOP PICK
        </div>
      )}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-black/60 backdrop-blur
                      text-zinc-300 text-[10px] font-bold px-2 py-1 rounded-full border border-white/10">
        <Images size={10} /> 4
      </div>

      <Link href={`/dashboard/products/detail/${product.id}`}
        className="relative overflow-hidden block bg-zinc-800">
        {/* Crossfade between primary and alternate image on hover */}
        <div className="relative aspect-square p-6">
          <img src={primaryImg} alt={product.title}
            className={`absolute inset-0 w-full h-full object-contain p-6 transition-opacity duration-500 ${hovered ? "opacity-0" : "opacity-100"}`}
            onError={(e) => handleProductImageError(e, product.category)} />
          <img src={altImg} alt={product.title}
            className={`absolute inset-0 w-full h-full object-contain p-6 transition-opacity duration-500 scale-105 ${hovered ? "opacity-100" : "opacity-0"}`}
            onError={(e) => handleProductImageError(e, product.category)} />
        </div>
        <AnimatePresence>
          {hovered && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-violet-950/20 flex items-end justify-center pb-4 pointer-events-none">
              <span className="flex items-center gap-1.5 bg-zinc-900/95 backdrop-blur px-4 py-2
                               rounded-full text-xs font-bold text-violet-300 border border-violet-500/30 shadow-lg">
                <Eye size={12} /> View Details + Zoom
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      <div className="flex flex-1 flex-col p-4 gap-2.5">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-400">{product.brand}</p>
          <Link href={`/dashboard/products/detail/${product.id}`}
            className="mt-1 block text-[13.5px] font-semibold leading-snug text-zinc-100
                       line-clamp-2 hover:text-violet-300 transition-colors">
            {product.title}
          </Link>
          <p className="mt-0.5 text-[11px] text-zinc-500">{CATEGORY_LABELS[product.category] || product.category}</p>
        </div>

        <StarRating rating={parseFloat(product.rating || "4.7")} />

        <div>
          <span className="text-xl font-extrabold text-white tracking-tight">${price.toFixed(2)}</span>
          <div className="flex items-center gap-1 mt-0.5">
            <Truck size={11} className="text-emerald-400" />
            <span className="text-[11px] text-emerald-400 font-semibold">Free Delivery</span>
          </div>
        </div>

        <StockPill status={product.stock_status} />

        <div className="mt-auto pt-1">
          <button type="button" onClick={() => onAdd(product.id)} disabled={isAdding || isAdded}
            className={`w-full h-10 rounded-full text-[13px] font-bold transition-all duration-200 disabled:cursor-not-allowed
              ${isAdded
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/50"
                : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-900/40 hover:shadow-lg hover:scale-[1.02] active:scale-[0.97]"
              }`}>
            {isAdding ? <Loader2 size={16} className="animate-spin mx-auto" />
              : isAdded ? <span className="flex items-center justify-center gap-1.5"><Check size={14} /> Added</span>
              : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function ListCard({ product, isAdding, isAdded, onAdd }: CardProps) {
  const price = product.price_cents / 100;
  return (
    <motion.article variants={itemVariants}
      className="flex gap-4 bg-zinc-900 rounded-2xl border border-white/5 p-4
                 hover:border-violet-500/25 hover:shadow-xl hover:shadow-violet-950/40 hover:-translate-y-0.5 transition-all duration-300">
      <Link href={`/dashboard/products/detail/${product.id}`} className="shrink-0">
        <div className="w-32 h-32 sm:w-40 sm:h-40 bg-zinc-800 rounded-xl overflow-hidden flex items-center justify-center p-3">
          <img src={getProductImageUrl(product)} alt={product.title}
            className="h-full w-full object-contain hover:scale-105 transition-transform duration-300"
            onError={(e) => handleProductImageError(e, product.category)} />
        </div>
      </Link>
      <div className="flex flex-1 min-w-0 gap-4 flex-col sm:flex-row sm:items-start">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-400">{product.brand}</p>
          <Link href={`/dashboard/products/detail/${product.id}`}
            className="mt-0.5 block text-base font-semibold text-zinc-100 hover:text-violet-300 transition-colors line-clamp-2">
            {product.title}
          </Link>
          <p className="text-xs text-zinc-500 mt-0.5">{CATEGORY_LABELS[product.category]}</p>
          <div className="mt-1.5"><StarRating rating={parseFloat(product.rating || "4.7")} /></div>
          {product.description && (
            <p className="mt-2 text-sm text-zinc-500 line-clamp-2 leading-relaxed">{product.description}</p>
          )}
          <div className="flex items-center gap-1 mt-2">
            <Truck size={11} className="text-emerald-400" />
            <span className="text-xs text-emerald-400 font-semibold">Free Delivery</span>
          </div>
          <div className="mt-1"><StockPill status={product.stock_status} /></div>
        </div>
        <div className="shrink-0 sm:w-36 flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-2 justify-between sm:justify-start">
          <div className="text-xl font-extrabold text-white">${price.toFixed(2)}</div>
          <button type="button" onClick={() => onAdd(product.id)} disabled={isAdding || isAdded}
            className={`sm:w-full h-9 px-5 sm:px-2 rounded-full text-xs font-bold transition-all duration-200 disabled:cursor-not-allowed
              ${isAdded ? "bg-emerald-600 text-white"
                : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-900/40"}`}>
            {isAdding ? <Loader2 size={14} className="animate-spin mx-auto" />
              : isAdded ? <span className="flex items-center justify-center gap-1"><Check size={12} /> Added</span>
              : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

type ACSuggestion = { id: number; title: string; brand: string; category: string; image_url: string | null };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedPriceFilter, setSelectedPriceFilter] = useState<PriceFilterId>("all");
  const [selectedSort, setSelectedSort] = useState<SortOptionId>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const [cartCount, setCartCount] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Autocomplete state
  const [acSuggestions, setAcSuggestions] = useState<ACSuggestion[]>([]);
  const [acOpen, setAcOpen] = useState(false);
  const [acIndex, setAcIndex] = useState(-1);
  const acTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  // Initial load — fetch all products once
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get<Product[]>("/products/?limit=600"),
      api.get<{ count: number }>("/product-cart/count").catch(() => ({ count: 0 })),
    ])
      .then(([items, countPayload]) => {
        if (cancelled) return;
        setProducts(items);
        setCartCount(countPayload.count);
      })
      .catch(() => { if (!cancelled) setProducts([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Debounced backend semantic search via Qdrant
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      const params = new URLSearchParams({ search: q, limit: "60" });
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (selectedBrand !== "all") params.set("brand", selectedBrand);
      api.get<Product[]>(`/products/?${params.toString()}`)
        .then((items) => { setSearchResults(items); setSearching(false); })
        .catch(() => { setSearchResults(null); setSearching(false); });
    }, 350);
    return () => { if (searchTimer.current) clearTimeout(searchTimer.current); };
  }, [searchQuery, selectedCategory, selectedBrand]);

  // Autocomplete fetch (150ms debounce, min 2 chars)
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) { setAcSuggestions([]); setAcOpen(false); return; }
    if (acTimer.current) clearTimeout(acTimer.current);
    acTimer.current = setTimeout(() => {
      const params = new URLSearchParams({ q, limit: "7" });
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      api.get<ACSuggestion[]>(`/products/autocomplete?${params}`)
        .then((hits) => { setAcSuggestions(hits); setAcOpen(hits.length > 0); setAcIndex(-1); })
        .catch(() => { setAcSuggestions([]); setAcOpen(false); });
    }, 150);
    return () => { if (acTimer.current) clearTimeout(acTimer.current); };
  }, [searchQuery, selectedCategory]);

  // Close autocomplete on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setAcOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  function selectSuggestion(s: ACSuggestion) {
    setSearchQuery(s.title);
    setAcOpen(false);
    setAcIndex(-1);
  }

  function handleSearchKeyDown(e: React.KeyboardEvent) {
    if (!acOpen || acSuggestions.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setAcIndex((i) => Math.min(i + 1, acSuggestions.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAcIndex((i) => Math.max(i - 1, -1)); }
    else if (e.key === "Enter" && acIndex >= 0) { e.preventDefault(); selectSuggestion(acSuggestions[acIndex]); }
    else if (e.key === "Escape") { setAcOpen(false); setAcIndex(-1); }
  }

  const categories = useMemo(() => {
    const vals = Array.from(new Set(products.map((p) => p.category)))
      .sort((a, b) => (CATEGORY_LABELS[a] || a).localeCompare(CATEGORY_LABELS[b] || b));
    return ["all", ...vals];
  }, [products]);

  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);

  const categoryCounts = useMemo(() =>
    products.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1; return acc;
    }, {}), [products]);

  const filteredProducts = useMemo(() => {
    // When a search is active, use semantically-ranked backend results
    if (searchResults !== null) {
      return searchResults.filter((p) => matchesPriceFilter(p.price_cents, selectedPriceFilter));
    }
    // No search — client-side filter + sort over the full catalog
    const result = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (selectedBrand !== "all" && p.brand !== selectedBrand) return false;
      if (!matchesPriceFilter(p.price_cents, selectedPriceFilter)) return false;
      return true;
    });
    result.sort((a, b) => {
      if (selectedSort === "price-asc") return a.price_cents - b.price_cents;
      if (selectedSort === "price-desc") return b.price_cents - a.price_cents;
      if (selectedSort === "rating-desc") return Number(b.rating || 0) - Number(a.rating || 0);
      if (selectedSort === "title-asc") return a.title.localeCompare(b.title);
      return Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title);
    });
    return result;
  }, [products, searchResults, selectedBrand, selectedCategory, selectedPriceFilter, selectedSort]);

  const addToCart = async (productId: number) => {
    if (addingId === productId || addedIds.has(productId)) return;
    setAddingId(productId);
    try {
      await api.post("/product-cart/", { product_id: productId, quantity: 1 });
      setAddedIds((prev) => new Set(prev).add(productId));
      setCartCount((c) => c + 1);
    } catch { /* api handles 401 */ } finally { setAddingId(null); }
  };

  const resetFilters = () => {
    setSearchQuery(""); setSelectedBrand("all");
    setSelectedCategory("all"); setSelectedPriceFilter("all"); setSelectedSort("featured");
  };

  const activeFilterCount =
    Number(selectedCategory !== "all") + Number(selectedBrand !== "all") +
    Number(selectedPriceFilter !== "all") + Number(searchQuery.trim().length > 0);

  const sidebarContent = (
    <div>
      {activeFilterCount > 0 && (
        <button type="button" onClick={resetFilters}
          className="w-full flex items-center justify-center gap-2 mb-5 py-2.5 rounded-full
                     border border-dashed border-violet-500/40 text-violet-400 text-sm font-bold
                     hover:bg-violet-950/30 transition-colors">
          <X size={13} /> Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
        </button>
      )}

      <FilterSection title="Category">
        <div className="space-y-0.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button key={cat} type="button"
                onClick={() => { setSelectedCategory(cat); setMobileFiltersOpen(false); }}
                className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm transition-all
                  ${active ? "bg-violet-950/60 text-violet-300 font-bold" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"}`}>
                <span className="flex items-center gap-2.5">
                  {active ? <div className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                    : <span className="text-zinc-600 shrink-0">{cat === "all" ? <span className="w-[14px] block" /> : CATEGORY_ICONS[cat]}</span>}
                  {cat === "all" ? "All Products" : CATEGORY_LABELS[cat] || cat}
                </span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0
                  ${active ? "bg-violet-500/20 text-violet-400" : "bg-zinc-800 text-zinc-500"}`}>
                  {cat === "all" ? products.length : categoryCounts[cat] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="space-y-0.5">
          {PRICE_FILTERS.map((f) => {
            const active = selectedPriceFilter === f.id;
            return (
              <button key={f.id} type="button" onClick={() => setSelectedPriceFilter(f.id)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-all
                  ${active ? "bg-violet-950/60 text-violet-300 font-bold" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"}`}>
                <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all
                  ${active ? "border-violet-500 bg-violet-500" : "border-zinc-600"}`}>
                  {active && <Check size={9} className="text-white" strokeWidth={3} />}
                </div>
                {f.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Brand" defaultOpen={true}>
        <div className="space-y-0.5 max-h-52 overflow-y-auto pr-1">
          {["all", ...brands].map((brand) => {
            const active = selectedBrand === brand;
            return (
              <button key={brand} type="button" onClick={() => setSelectedBrand(brand)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition-all
                  ${active ? "bg-violet-950/60 text-violet-300 font-bold" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"}`}>
                <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all
                  ${active ? "border-violet-500 bg-violet-500" : "border-zinc-600"}`}>
                  {active && <Check size={9} className="text-white" strokeWidth={3} />}
                </div>
                {brand === "all" ? "All Brands" : brand}
              </button>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090F] text-zinc-100">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-white/5 shadow-xl shadow-black/20">
        <div className="mx-auto max-w-[1500px] px-4 py-3.5 flex items-center gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <AppBackButton fallbackHref="/dashboard"
              className="rounded-xl border border-white/10 p-2 hover:bg-white/5 transition-colors"
              iconClassName="text-zinc-400" />
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-violet-400">Social Plus</p>
              <h1 className="text-[15px] font-bold text-zinc-100 leading-tight">Developer Marketplace</h1>
            </div>
          </div>

          <div className="flex-1 max-w-2xl hidden md:block" ref={searchWrapRef}>
            <div className="relative">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none z-10" />
              <input type="text" value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                onFocus={() => acSuggestions.length > 0 && setAcOpen(true)}
                placeholder="Search laptops, monitors, keyboards, desks..."
                className="w-full bg-zinc-800/80 border border-white/10 rounded-full py-2.5 pl-11 pr-5
                           text-sm text-zinc-100 placeholder-zinc-600 outline-none
                           focus:border-violet-500/50 focus:bg-zinc-800 transition-all" />
              {searchQuery && (
                <button type="button" onClick={() => { setSearchQuery(""); setAcOpen(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                  <X size={14} />
                </button>
              )}
              <AnimatePresence>
                {acOpen && acSuggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 top-full mt-2 z-50 bg-zinc-900 border border-white/10
                               rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">
                    {acSuggestions.map((s, i) => (
                      <li key={s.id}>
                        <button type="button" onMouseDown={() => selectSuggestion(s)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors
                            ${acIndex === i ? "bg-violet-600/20 text-violet-200" : "hover:bg-white/5 text-zinc-200"}`}>
                          <Search size={13} className="shrink-0 text-zinc-500" />
                          <span className="flex-1 text-sm truncate">{s.title}</span>
                          <span className="shrink-0 text-[10px] font-bold text-violet-400 bg-violet-500/10
                                          border border-violet-500/20 rounded-full px-2 py-0.5">
                            {CATEGORY_LABELS[s.category] ?? s.category}
                          </span>
                        </button>
                      </li>
                    ))}
                    <li className="px-4 py-2 border-t border-white/5 flex items-center gap-1.5 text-[10px] text-zinc-600">
                      <span>↑↓ navigate</span><span>·</span><span>↵ select</span><span>·</span><span>esc close</span>
                    </li>
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </div>

          <Link href="/dashboard/products/cart"
            className="ml-auto flex items-center gap-2 bg-violet-600 hover:bg-violet-700 active:bg-violet-800
                       text-white rounded-full px-4 py-2.5 text-sm font-bold transition-colors
                       shadow-lg shadow-violet-900/40 shrink-0">
            <ShoppingCart size={15} />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="bg-white text-violet-700 text-[11px] font-extrabold px-1.5 py-0.5 rounded-full leading-none">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        <div className="md:hidden px-4 pb-3">
          <label className="relative block">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-zinc-800/80 border border-white/10 rounded-full py-2 pl-9 pr-4
                         text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/50 transition-all" />
          </label>
        </div>
      </header>

      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden border-b border-white/5"
        style={{ background: "radial-gradient(ellipse at 30% 50%, rgba(109,40,217,0.15) 0%, transparent 60%), #09090F" }}>
        <div className="mx-auto max-w-[1500px] px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600/20 border border-violet-500/30">
                <Zap size={12} className="text-violet-400" />
              </div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-400">
                Curated Dev Hardware
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Build Your Perfect<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
                Developer Setup
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-zinc-500 max-w-md leading-relaxed">
              Premium laptops, monitors, keyboards, audio gear, and ergonomic furniture —
              handpicked for engineers and creators.
            </p>
          </div>
          <div className="flex items-center gap-8 shrink-0">
            {[
              { icon: <Truck size={18} />, label: "Free Delivery", sub: "All orders" },
              { icon: <Award size={18} />, label: "Curated Picks", sub: "Dev-approved" },
              { icon: <Zap size={18} />, label: "Fast Ship", sub: "2-day delivery" },
            ].map((b) => (
              <div key={b.label} className="flex flex-col items-center text-center">
                <div className="w-11 h-11 rounded-full bg-violet-950/60 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-2">
                  {b.icon}
                </div>
                <p className="text-xs font-bold text-zinc-200">{b.label}</p>
                <p className="text-[10px] text-zinc-600 mt-0.5">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category Strip ── */}
      <div className="bg-zinc-900/40 border-b border-white/5 sticky top-[57px] md:top-[65px] z-20 backdrop-blur-sm">
        <div className="mx-auto max-w-[1500px] px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-none">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button key={cat} type="button" onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap
                             transition-all shrink-0 border
                             ${active
                               ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-transparent shadow-md shadow-violet-900/50"
                               : "bg-zinc-800/60 text-zinc-400 border-white/5 hover:bg-zinc-700/60 hover:text-zinc-200 hover:border-white/10"}`}>
                <span className={active ? "text-violet-200" : "text-zinc-600"}>
                  {cat !== "all" && CATEGORY_ICONS[cat]}
                </span>
                {cat === "all" ? "All Products" : CATEGORY_LABELS[cat] || cat}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold
                  ${active ? "bg-white/20 text-white" : "bg-zinc-700 text-zinc-500"}`}>
                  {cat === "all" ? products.length : categoryCounts[cat] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main Layout ── */}
      <main className="mx-auto max-w-[1500px] px-4 py-6">
        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-[270px] shrink-0">
            <div className="bg-zinc-900 rounded-2xl border border-white/5 p-5 sticky top-[120px]">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-extrabold text-zinc-100">Filters</h3>
                {activeFilterCount > 0 && (
                  <span className="text-xs bg-violet-950/60 text-violet-400 font-extrabold px-2.5 py-1 rounded-full border border-violet-500/20">
                    {activeFilterCount} active
                  </span>
                )}
              </div>
              {sidebarContent}
            </div>
          </aside>

          {/* Products Area */}
          <div className="flex-1 min-w-0">
            {/* Sort bar */}
            <div className="bg-zinc-900 rounded-2xl border border-white/5 px-4 py-3 mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button type="button" onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 border border-white/10 rounded-full px-3 py-1.5 text-xs font-bold text-zinc-400 hover:bg-zinc-800 transition-colors">
                  <SlidersHorizontal size={12} />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="bg-violet-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p className="text-sm text-zinc-500">
                  <span className="font-bold text-zinc-200">{filteredProducts.length}</span> results
                  {searchQuery.trim() && (
                    <> for <span className="font-semibold text-zinc-200">&ldquo;{searchQuery.trim()}&rdquo;</span></>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-600 hidden sm:block">Sort by:</span>
                  <select value={selectedSort} onChange={(e) => setSelectedSort(e.target.value as SortOptionId)}
                    className="text-sm font-semibold text-zinc-300 bg-transparent cursor-pointer outline-none">
                    {SORT_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </div>
                <div className="flex rounded-xl overflow-hidden border border-white/10">
                  <button type="button" onClick={() => setViewMode("grid")} title="Grid view"
                    className={`p-2 transition-colors ${viewMode === "grid" ? "bg-violet-600 text-white" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"}`}>
                    <Grid3X3 size={14} />
                  </button>
                  <button type="button" onClick={() => setViewMode("list")} title="List view"
                    className={`p-2 transition-colors ${viewMode === "list" ? "bg-violet-600 text-white" : "text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"}`}>
                    <LayoutList size={14} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center min-h-[420px] bg-zinc-900 rounded-2xl border border-white/5">
                <div className="w-16 h-16 rounded-full bg-violet-950/40 border border-violet-500/20 flex items-center justify-center mb-4">
                  <Loader2 size={28} className="animate-spin text-violet-400" />
                </div>
                <p className="text-sm font-semibold text-zinc-500">Loading products...</p>
              </div>
            ) : searching ? (
              <div className="flex flex-col items-center justify-center min-h-[420px] bg-zinc-900 rounded-2xl border border-white/5">
                <div className="w-16 h-16 rounded-full bg-violet-950/40 border border-violet-500/20 flex items-center justify-center mb-4">
                  <Loader2 size={28} className="animate-spin text-violet-400" />
                </div>
                <p className="text-sm font-semibold text-zinc-500">Searching&hellip;</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-24 bg-zinc-900 rounded-2xl border border-white/5">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={24} className="text-zinc-600" />
                </div>
                <h3 className="text-xl font-extrabold text-zinc-200">No products found</h3>
                <p className="mt-1.5 text-sm text-zinc-500">Try adjusting your filters or search term</p>
                <button type="button" onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full
                             bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold
                             hover:from-violet-700 hover:to-indigo-700 transition-all shadow-md shadow-violet-900/40">
                  <X size={14} /> Clear all filters
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <motion.div key="grid" variants={containerVariants} initial="hidden" animate="visible"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <GridCard key={product.id} product={product}
                    isAdding={addingId === product.id} isAdded={addedIds.has(product.id)} onAdd={addToCart} />
                ))}
              </motion.div>
            ) : (
              <motion.div key="list" variants={containerVariants} initial="hidden" animate="visible"
                className="space-y-3">
                {filteredProducts.map((product) => (
                  <ListCard key={product.id} product={product}
                    isAdding={addingId === product.id} isAdded={addedIds.has(product.id)} onAdd={addToCart} />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* ── Mobile Filter Drawer ── */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-40 lg:hidden"
              onClick={() => setMobileFiltersOpen(false)} />
            <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-zinc-900 border-r border-white/5 z-50 lg:hidden overflow-y-auto shadow-2xl">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                <h3 className="font-extrabold text-zinc-100">Filters</h3>
                <button type="button" onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 rounded-full hover:bg-zinc-800 transition-colors">
                  <X size={18} className="text-zinc-400" />
                </button>
              </div>
              <div className="p-5">{sidebarContent}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
