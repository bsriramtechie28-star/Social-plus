"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check, ChevronRight, Loader2,
  ShieldCheck, ShoppingCart, Star, Truck, Zap,
} from "lucide-react";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import { api } from "@/lib/api";
import {
  getProductGalleryImages,
  getProductVideoUrl,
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

function getStockLabel(s: string) {
  if (!s || s === "in_stock") return { label: "In Stock", cls: "text-emerald-400" };
  if (s === "backorder") return { label: "Available on Backorder", cls: "text-amber-400" };
  return { label: "Currently Unavailable", cls: "text-rose-400" };
}

// ── Amazon-style zoom magnifier ───────────────────────────────────────────────
function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [panel, setPanel] = useState<{ top: number; left: number } | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
    setPanel({ top: r.top, left: r.right + 14 });
  };

  const lensW = 38; // lens is 38% of container width/height

  return (
    <>
      <div
        onMouseMove={handleMove}
        onMouseLeave={() => { setPos(null); setPanel(null); }}
        className="relative cursor-crosshair aspect-square bg-zinc-800/50 rounded-xl overflow-hidden
                   flex items-center justify-center p-8 select-none"
      >
        <img src={src} alt={alt}
          className="h-full w-full object-contain drop-shadow-xl"
          onError={(e) => handleProductImageError(e)} />

        {/* Lens box */}
        {pos && (
          <div
            className="absolute pointer-events-none border-2 border-violet-400/70 bg-violet-400/10 rounded-sm"
            style={{
              width: `${lensW}%`,
              height: `${lensW}%`,
              left: `${Math.max(0, Math.min(100 - lensW, pos.x * 100 - lensW / 2))}%`,
              top: `${Math.max(0, Math.min(100 - lensW, pos.y * 100 - lensW / 2))}%`,
            }}
          />
        )}

        {!pos && (
          <p className="absolute bottom-3 right-4 text-xs text-zinc-600 font-medium pointer-events-none">
            Hover to zoom
          </p>
        )}
      </div>

      {/* Fixed zoom panel — appears to the right */}
      {pos && panel && (
        <div
          className="fixed z-[200] w-[400px] h-[400px] rounded-xl overflow-hidden
                     border border-violet-500/25 bg-zinc-900 shadow-2xl shadow-black/70 pointer-events-none"
          style={{ top: panel.top, left: Math.min(panel.left, window.innerWidth - 416) }}
        >
          <img src={src} alt={alt}
            className="absolute w-full h-full object-contain"
            style={{
              transform: "scale(2.8)",
              transformOrigin: `${pos.x * 100}% ${pos.y * 100}%`,
            }}
            onError={(e) => handleProductImageError(e)}
          />
          <div className="absolute bottom-2 right-3 text-[10px] text-zinc-600 font-medium">
            2.8× zoom
          </div>
        </div>
      )}
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    api.get<Product>(`/products/${id}`)
      .then(setProduct).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { setSelectedIndex(0); }, [product?.id]);

  const addToCart = async () => {
    if (!product || adding) return;
    setAdding(true);
    try {
      await api.post("/product-cart/", { product_id: product.id, quantity: 1 });
      setAdded(true);
    } catch { /* api handles 401 */ } finally { setAdding(false); }
  };

  const highlights = useMemo(() => {
    if (!product?.description) return [];
    return product.description.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5);
  }, [product?.description]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090F]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-violet-950/40 border border-violet-500/20 flex items-center justify-center">
            <Loader2 size={28} className="animate-spin text-violet-400" />
          </div>
          <p className="text-sm text-zinc-500 font-medium">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090F]">
        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-10 text-center">
          <h1 className="text-2xl font-bold text-zinc-100">Product not found</h1>
          <Link href="/dashboard/products"
            className="mt-3 inline-block text-violet-400 hover:text-violet-300 text-sm">
            ← Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  const galleryUrls = getProductGalleryImages(product);
  const videoUrl    = getProductVideoUrl(product);

  type GalleryItem = { url: string; kind: "image" | "video" };
  const galleryItems: GalleryItem[] = [
    ...galleryUrls.map((url) => ({ url, kind: "image" as const })),
    ...(videoUrl ? [{ url: videoUrl, kind: "video" as const }] : []),
  ];

  const selected     = galleryItems[Math.min(selectedIndex, galleryItems.length - 1)];
  const currentImg   = selected?.kind === "image" ? selected.url : galleryUrls[0] ?? "";
  const price        = product.price_cents / 100;
  const stock        = getStockLabel(product.stock_status);

  function ytThumbnail(embedUrl: string) {
    const id = embedUrl.match(/embed\/([^?&]+)/)?.[1];
    return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : "";
  }

  return (
    <div className="min-h-screen bg-[#09090F] text-zinc-100">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md border-b border-white/5">
        <div className="mx-auto max-w-[1500px] px-4 py-3.5 flex items-center gap-3">
          <AppBackButton fallbackHref="/dashboard/products"
            className="rounded-xl border border-white/10 p-2 hover:bg-white/5 transition-colors shrink-0"
            iconClassName="text-zinc-400" />
          <div className="flex items-center gap-2 text-sm min-w-0">
            <Link href="/dashboard/products" className="text-violet-400 hover:text-violet-300 shrink-0 transition-colors">
              Marketplace
            </Link>
            <ChevronRight size={14} className="shrink-0 text-zinc-700" />
            <span className="text-zinc-500 shrink-0">{CATEGORY_LABELS[product.category] || product.category}</span>
            <ChevronRight size={14} className="shrink-0 text-zinc-700" />
            <span className="text-zinc-300 font-medium truncate">{product.title}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6">
        <div className="grid gap-5 xl:grid-cols-[5rem_minmax(0,1fr)_320px_280px]">

          {/* ── Thumbnail Strip ── */}
          <div className="order-2 flex gap-2 overflow-x-auto xl:order-1 xl:flex-col xl:overflow-visible pb-1 xl:pb-0">
            {galleryItems.map((item, i) => (
              <button key={i} type="button" onClick={() => setSelectedIndex(i)}
                className={`relative flex-none w-[68px] h-[68px] rounded-xl overflow-hidden border-2 transition-all duration-200 bg-zinc-800
                  ${selectedIndex === i ? "border-violet-500 shadow-lg shadow-violet-900/50" : "border-zinc-700 hover:border-zinc-500"}`}>
                <img
                  src={item.kind === "video" ? ytThumbnail(item.url) : item.url}
                  alt={`View ${i + 1}`}
                  className="w-full h-full object-contain p-1.5"
                  onError={(e) => handleProductImageError(e, product.category)}
                />
                {item.kind === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <div className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                      <div className="w-0 h-0 border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[9px] border-l-zinc-900 ml-0.5" />
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* ── Main Image / Video ── */}
          <div className="order-1 rounded-2xl border border-white/5 bg-zinc-900 p-4 xl:order-2">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                {selected?.kind === "video" ? "Product Video" : "Product Image"}
              </span>
              <span className="text-xs font-bold text-zinc-600">{selectedIndex + 1} / {galleryItems.length}</span>
            </div>
            {selected?.kind === "video" ? (
              <div className="aspect-square rounded-xl overflow-hidden bg-black">
                <iframe
                  src={`${selected.url}?autoplay=1&rel=0`}
                  title="Product video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            ) : (
              <ZoomableImage src={currentImg} alt={product.title} />
            )}
          </div>

          {/* ── Product Info ── */}
          <div className="order-3 rounded-2xl border border-white/5 bg-zinc-900 p-6 space-y-5">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-400">{product.brand}</p>
              <h1 className="mt-1.5 text-2xl font-extrabold leading-tight text-zinc-100">{product.title}</h1>
              <p className="mt-1 text-sm text-zinc-500">{CATEGORY_LABELS[product.category]}</p>
            </div>

            {/* Stars */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1,2,3,4,5].map((i) => {
                  const r = parseFloat(product.rating || "4.7");
                  return <Star key={i} size={15}
                    className={i <= Math.floor(r) ? "fill-amber-400 text-amber-400" : "fill-zinc-700 text-zinc-700"} />;
                })}
              </div>
              <span className="text-sm font-bold text-amber-400">{product.rating || "4.7"}</span>
              <span className="text-zinc-700">·</span>
              <span className="text-sm text-zinc-500">{galleryItems.length} media</span>
            </div>

            {product.featured && (
              <div className="inline-flex items-center gap-1.5 bg-violet-600/15 border border-violet-500/25 rounded-full px-3 py-1.5">
                <Zap size={12} className="text-violet-400" />
                <span className="text-xs font-bold text-violet-300">Top Pick · Dev Approved</span>
              </div>
            )}

            {/* Price */}
            <div className="pt-4 border-t border-white/5">
              <span className="text-4xl font-extrabold text-white tracking-tight">${price.toFixed(2)}</span>
              <div className="flex items-center gap-1.5 mt-2">
                <Truck size={13} className="text-emerald-400" />
                <span className="text-sm text-emerald-400 font-semibold">Free Delivery</span>
              </div>
              <p className={`mt-1.5 text-sm font-bold ${stock.cls}`}>{stock.label}</p>
            </div>

            {/* About */}
            <div className="pt-4 border-t border-white/5">
              <h2 className="text-sm font-bold text-zinc-300 mb-2.5">About this product</h2>
              <p className="text-sm leading-7 text-zinc-400">{product.description}</p>
              {highlights.length > 1 && (
                <ul className="mt-3 space-y-2">
                  {highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-zinc-400">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
                      {h.charAt(0).toUpperCase() + h.slice(1)}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex gap-4 pt-4 border-t border-white/5 text-xs text-zinc-600">
              <div className="flex items-start gap-1.5">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-zinc-700" />
                <span>Secure checkout, payment on-platform</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Truck size={13} className="mt-0.5 shrink-0 text-zinc-700" />
                <span>Shipping details at checkout</span>
              </div>
            </div>
          </div>

          {/* ── Buy Box ── */}
          <aside className="order-4 rounded-2xl border border-white/5 bg-zinc-900 p-5 xl:sticky xl:top-24 xl:h-fit space-y-4">
            <div>
              <div className="text-4xl font-extrabold text-white tracking-tight">${price.toFixed(2)}</div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Truck size={13} className="text-emerald-400" />
                <span className="text-xs text-emerald-400 font-semibold">Free Delivery</span>
              </div>
              <p className={`mt-1 text-sm font-bold ${stock.cls}`}>{stock.label}</p>
            </div>

            <div className="space-y-1.5 text-xs text-zinc-500 border-t border-white/5 pt-4">
              <div className="flex gap-2">
                <ShieldCheck size={12} className="text-zinc-600 mt-0.5 shrink-0" />
                <span>Order summary &amp; payment stay on-platform</span>
              </div>
              <div className="flex gap-2">
                <Check size={12} className="text-zinc-600 mt-0.5 shrink-0" />
                <span>Browse all {galleryItems.length} product media before buying</span>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button type="button" onClick={() => void addToCart()} disabled={adding || added}
                className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold
                             transition-all duration-200 disabled:cursor-not-allowed
                  ${added
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/40"
                    : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-900/40 hover:scale-[1.02] active:scale-[0.98]"
                  }`}>
                {adding ? <Loader2 size={16} className="animate-spin" />
                  : added ? <><Check size={15} /> Added to Cart</>
                  : <><ShoppingCart size={15} /> Add to Cart</>}
              </button>

              <Link href="/dashboard/products/cart"
                className="inline-flex h-11 w-full items-center justify-center rounded-full
                           border border-white/10 text-sm font-bold text-zinc-300
                           hover:bg-zinc-800 hover:text-zinc-100 transition-colors">
                Go to Cart
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
