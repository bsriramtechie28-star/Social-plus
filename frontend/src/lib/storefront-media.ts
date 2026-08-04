import type { SyntheticEvent } from "react";
import type { Book, Product, ProductMedia } from "@/lib/types";

// ── Helpers ───────────────────────────────────────────────────────────────────

const DJ = "https://cdn.dummyjson.com/product-images";
const US = "https://images.unsplash.com/photo-";
const Q  = "?auto=format&fit=crop&q=85&w=700";
const QL = "?auto=format&fit=crop&q=85&w=900";

function dj(path: string): string { return `${DJ}/${path}`; }
function us(id: string, large = false): string { return `${US}${id}${large ? QL : Q}`; }

// ── Confirmed-correct Unsplash IDs (every one verified from actual screenshots) ──
const U = {
  mechKb:     "1618384887929-16ec33fab9ef", // backlit mechanical keyboard ✓
  darkMouse:  "1527864550417-7fd91fc51a46", // dark wireless mouse on white ✓
  sonyWH:     "1505740420928-5e560c06d30e", // Sony WH headphones ✓
  dualMon:    "1527443224154-c4a3942d3acf", // dual monitor desk setup ✓
  macbook:    "1496181133206-80ce9b88a853", // silver MacBook ✓
  router:     "1558494949-ef010cbdcc31",    // TP-Link router ✓
  laptopCode: "1484788984921-03950022c9ef", // laptop showing code, no brand ✓
  deskClean:  "1593642632559-0c6d3fc62b89", // clean iMac desk ✓
  chair:      "1580480055273-228ff5388ef8", // black office chair, static photo ✓
};

// ── DummyJSON verified URLs ───────────────────────────────────────────────────
// Real product photography — fetched from dummyjson.com API and confirmed

// Laptops: brand → [img1, img2, img3] (3 real product photos per brand)
const LAPTOP_IMGS: Record<string, string[]> = {
  apple:   [1,2,3].map(n => dj(`laptops/apple-macbook-pro-14-inch-space-grey/${n}.webp`)),
  asus:    [1,2,3].map(n => dj(`laptops/asus-zenbook-pro-dual-screen-laptop/${n}.webp`)),
  huawei:  [1,2,3].map(n => dj(`laptops/huawei-matebook-x-pro/${n}.webp`)),
  lenovo:  [1,2,3].map(n => dj(`laptops/lenovo-yoga-920/${n}.webp`)),
  dell:    [1,2,3].map(n => dj(`laptops/new-dell-xps-13-9300-laptop/${n}.webp`)),
};
// Brands without DummyJSON entries use the Asus Zenbook (thin ultrabook look)
const LAPTOP_DEFAULT = LAPTOP_IMGS.asus;

// Office chair: static Unsplash photos (no animated WebP)
const CHAIR_IMGS = [
  us(U.chair),
  us(U.chair, true),
  us(U.deskClean),
];

// Headphones: AirPods Max (over-ear) + Sony WH Unsplash for variety
const AUDIO_IMGS = [
  dj("mobile-accessories/apple-airpods-max-silver/1.webp"),
  us(U.sonyWH),
  dj("mobile-accessories/beats-flex-wireless-earphones/1.webp"),
  us(U.sonyWH),
];

// ── Static pools for other categories (only confirmed Unsplash IDs) ───────────
// NOTE: some are repeated — repeating a correct photo is better than showing wrong ones.
const POOLS: Record<string, string[]> = {
  monitor:    [us(U.dualMon),    us(U.dualMon),    us(U.deskClean),  us(U.dualMon)],
  keyboard:   [us(U.mechKb),     us(U.mechKb),     us(U.mechKb),     us(U.mechKb)],
  mouse:      [us(U.darkMouse),  us(U.darkMouse),  us(U.darkMouse),  us(U.darkMouse)],
  dock:       [us(U.deskClean),  us(U.deskClean),  us(U.dualMon),    us(U.deskClean)],
  storage:    [us(U.deskClean),  us(U.router),     us(U.deskClean),  us(U.router)],
  camera:     [us(U.dualMon),    us(U.deskClean),  us(U.dualMon),    us(U.deskClean)],
  desk:       [us(U.deskClean),  us(U.deskClean),  us(U.laptopCode), us(U.deskClean)],
  workspace:  [us(U.deskClean),  us(U.laptopCode), us(U.deskClean),  us(U.laptopCode)],
  networking: [us(U.router),     us(U.router),     us(U.deskClean),  us(U.router)],
  lab:        [us(U.router),     us(U.deskClean),  us(U.router),     us(U.deskClean)],
  desktop:    [us(U.dualMon),    us(U.deskClean),  us(U.dualMon),    us(U.deskClean)],
};

// ── Specific brand/model overrides ────────────────────────────────────────────
const OVERRIDES: Array<{ terms: string[]; url: string }> = [
  { terms: ["apple", "macbook"],                    url: us(U.macbook)  },
  { terms: ["sony wh", "sony xm", "sony mdr"],      url: us(U.sonyWH)   },
  { terms: ["keychron", "das keyboard"],            url: us(U.mechKb)   },
  { terms: ["logitech mx master"],                  url: us(U.darkMouse)},
];

function isExternal(url: string) {
  return url.startsWith("http://") || url.startsWith("https://");
}

function keywordOverride(title: string, brand: string): string | null {
  const text = `${title} ${brand}`.toLowerCase();
  for (const ov of OVERRIDES) {
    if (ov.terms.some((t) => text.includes(t))) return ov.url;
  }
  return null;
}

// Returns DummyJSON laptop images for known brands, Asus for everything else
function laptopImages(brand: string): string[] {
  const b = (brand ?? "").toLowerCase().split(" ")[0];
  return LAPTOP_IMGS[b] ?? LAPTOP_DEFAULT;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function getProductFallbackImage(category?: string | null): string {
  if (category === "laptop") return LAPTOP_DEFAULT[0];
  if (category === "chair")  return CHAIR_IMGS[0];
  if (category === "audio")  return AUDIO_IMGS[1]; // Sony WH
  return POOLS[category ?? ""]?.[0] ?? us(U.deskClean);
}

export function getPrimaryProductMedia(
  product: Pick<Product, "category" | "image_url" | "media">,
): ProductMedia | null {
  return product.media?.find((m) => m.media_type === "image") ?? null;
}

export function getProductImageUrl(
  product: Pick<Product, "id" | "title" | "brand" | "category" | "image_url" | "media">,
): string {
  const pm = getPrimaryProductMedia(product);
  if (pm?.url?.trim() && isExternal(pm.url.trim())) return pm.url.trim();
  if (product.image_url?.trim() && isExternal(product.image_url.trim())) return product.image_url.trim();

  const kw = keywordOverride(product.title ?? "", product.brand ?? "");
  if (kw) return kw;

  if (product.category === "laptop") return laptopImages(product.brand ?? "")[0];
  if (product.category === "chair")  return CHAIR_IMGS[0];
  if (product.category === "audio")  return AUDIO_IMGS[(product.id ?? 0) % AUDIO_IMGS.length];

  const pool = POOLS[product.category];
  if (pool) return pool[(product.id ?? 0) % pool.length];
  return us(U.deskClean);
}

export function getAlternateProductImage(
  product: Pick<Product, "id" | "title" | "brand" | "category" | "image_url" | "media">,
): string {
  // If the product has real media images, use the second one as the hover alternate
  const mediaImgs = (product.media ?? [])
    .filter((m) => m.media_type === "image" && m.url?.trim() && isExternal(m.url.trim()));
  if (mediaImgs.length >= 2) return mediaImgs[1].url.trim();
  if (mediaImgs.length === 1) return mediaImgs[0].url.trim();

  // If product has a direct image_url, use it
  if (product.image_url?.trim() && isExternal(product.image_url.trim())) {
    return product.image_url.trim();
  }

  if (product.category === "laptop") {
    const imgs = laptopImages(product.brand ?? "");
    return imgs[1] ?? imgs[0];
  }
  if (product.category === "chair") return CHAIR_IMGS[1] ?? CHAIR_IMGS[0];
  if (product.category === "audio") {
    const primaryIdx = (product.id ?? 0) % AUDIO_IMGS.length;
    return AUDIO_IMGS[(primaryIdx + 1) % AUDIO_IMGS.length];
  }
  const pool = POOLS[product.category];
  if (pool) return pool[((product.id ?? 0) + 1) % pool.length];
  return us(U.deskClean);
}

export function getProductVideoUrl(
  product: Pick<Product, "media">,
): string | null {
  return (product.media ?? []).find((m) => m.media_type === "video" && m.url)?.url ?? null;
}

export function getProductGalleryImages(
  product: Pick<Product, "id" | "title" | "brand" | "category" | "image_url" | "media">,
): string[] {
  const ext = (product.media ?? []).filter((m) => m.url && isExternal(m.url) && m.media_type !== "video");
  if (ext.length > 0) return ext.map((m) => m.url);

  if (product.category === "laptop") {
    const imgs = laptopImages(product.brand ?? "");
    // 4 thumbnails: 3 real product shots + repeat first
    return [...imgs, imgs[0]];
  }
  if (product.category === "chair") {
    return [...CHAIR_IMGS, CHAIR_IMGS[0]];
  }
  if (product.category === "audio") {
    return AUDIO_IMGS;
  }

  const pool = POOLS[product.category];
  if (pool) return pool;
  return [us(U.deskClean), us(U.laptopCode), us(U.dualMon), us(U.deskClean)];
}

export function getSecondaryProductImageUrl(product: Pick<Product, "media">): string | null {
  const imgs = product.media?.filter((m) => m.media_type === "image") ?? [];
  return imgs[1]?.url || null;
}

export function getProductMediaThumbnail(
  media: Pick<ProductMedia, "media_type" | "thumbnail_url" | "url">,
): string {
  return media.thumbnail_url?.trim() || media.url;
}

export function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>,
  category?: string | null,
) {
  const fallback = getProductFallbackImage(category);
  if (event.currentTarget.getAttribute("src") === fallback) return;
  event.currentTarget.setAttribute("src", fallback);
}

export function getBookCoverUrl(book: Pick<Book, "cover_url" | "isbn">): string {
  return book.cover_url?.trim() || `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
}
