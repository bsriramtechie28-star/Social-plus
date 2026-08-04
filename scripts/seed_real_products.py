#!/usr/bin/env python3
"""
Download real Amazon Electronics product data from HuggingFace (no login required)
and seed it into PostgreSQL + Qdrant with real product images from Amazon CDN.

Usage:
    python scripts/seed_real_products.py [--count 500] [--clear]

    --count N   : Number of products to import (default 500)
    --clear     : Delete all non-default products before importing
"""
import os
import re
import sys
import argparse
import httpx
import psycopg2

DB = {
    "host": os.getenv("DATABASE_HOSTNAME", "localhost"),
    "port": int(os.getenv("DATABASE_PORT", "5432")),
    "dbname": os.getenv("DATABASE_NAME", "postgres"),
    "user": os.getenv("DATABASE_USERNAME", "postgres"),
    "password": os.getenv("DATABASE_PASSWORD", "123456789"),
}
QDRANT_HOST = os.getenv("QDRANT_HOST", "localhost")
QDRANT_PORT = int(os.getenv("QDRANT_PORT", "6333"))
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
COLLECTION = "products"

# Keep slugs that come from our hand-curated SE catalog untouched
PROTECTED_SLUG_PREFIXES = (
    "lenovo-", "macbook-", "dell-", "hp-", "asus-", "acer-", "razer-",
    "framework-", "custom-", "apple-", "beelink-", "minisforum-",
    "ultrawide-", "ips-", "samsung-", "benq-", "keychron-", "logitech-",
    "steelseries-", "anker-", "caldigit-", "wd-", "crucial-", "sony-",
    "audio-technica-", "presonus-", "jabra-", "elgato-", "flexispot-",
    "fully-", "branch-", "herman-", "moleskine-", "ugreen-", "raspberry-",
    "intel-", "tplink-", "ubiquiti-", "system76-", "das-keyboard-",
    "zsa-", "glorious-", "nuphy-", "dygma-", "secretlab-", "blue-",
    "bose-", "arduino-", "espressif-", "ergotron-", "owc-", "insta360-",
)

# Ordered by specificity — first match wins
CATEGORY_RULES = [
    ("laptop",     ["laptop", "notebook", "ultrabook", "chromebook", "2-in-1 laptop"]),
    ("desktop",    ["desktop computer", "mini pc", "mac mini", "nuc desktop", "tower pc"]),
    ("monitor",    ["computer monitor", "gaming monitor", "4k monitor", "curved monitor",
                    "ultrawide monitor", "lcd monitor", "led monitor", "ips monitor"]),
    ("keyboard",   ["mechanical keyboard", "wireless keyboard", "gaming keyboard",
                    "computer keyboard", "usb keyboard", "bluetooth keyboard"]),
    ("mouse",      ["computer mouse", "wireless mouse", "gaming mouse", "trackball",
                    "optical mouse", "ergonomic mouse"]),
    ("audio",      ["headphone", "over-ear headphone", "in-ear", "earphone", "earbud",
                    "noise canceling", "wireless headset", "gaming headset",
                    "usb microphone", "condenser microphone", "studio monitor speaker",
                    "computer speaker", "bluetooth speaker"]),
    ("camera",     ["webcam", "web camera", "usb camera", "hd camera for computer"]),
    ("storage",    ["solid state drive", "ssd", "nvme", "m.2 ssd", "external ssd",
                    "portable ssd", "hard drive", "hdd", "flash drive", "thumb drive",
                    "usb drive", "memory card", "sd card"]),
    ("dock",       ["docking station", "usb hub", "usb-c hub", "thunderbolt dock",
                    "type-c hub", "laptop dock", "port replicator"]),
    ("networking", ["wifi router", "wireless router", "mesh wifi", "network switch",
                    "ethernet switch", "range extender", "wi-fi adapter", "network adapter"]),
    ("workspace",  ["monitor arm", "monitor stand", "laptop stand", "cable management",
                    "desk mat", "mouse pad", "wrist rest"]),
    ("lab",        ["microcontroller", "raspberry pi", "arduino", "development board",
                    "single board computer", "fpga", "esp32"]),
]


def detect_category(title: str, raw_categories) -> str | None:
    text = title.lower()
    # Also flatten the category list from Amazon
    if isinstance(raw_categories, list):
        for c in raw_categories:
            if isinstance(c, list):
                text += " " + " ".join(c).lower()
            elif isinstance(c, str):
                text += " " + c.lower()

    for cat, keywords in CATEGORY_RULES:
        if any(kw in text for kw in keywords):
            return cat
    return None


def parse_price_cents(val) -> int | None:
    if not val:
        return None
    try:
        p = float(re.sub(r"[^0-9.]", "", str(val)))
        if p < 1 or p > 9999:
            return None
        return int(p * 100)
    except Exception:
        return None


def _is_static_image(url: str) -> bool:
    return (url and isinstance(url, str)
            and url.startswith("http")
            and not url.lower().endswith(".gif"))


def best_image(images_field) -> str | None:
    if not images_field:
        return None
    for key in ("hi_res", "large", "thumb"):
        for url in (images_field.get(key) or []):
            if _is_static_image(url):
                return url
    return None


def gallery_urls(images_field, limit=4) -> list:
    urls = []
    if not images_field:
        return urls
    for key in ("hi_res", "large"):
        for url in (images_field.get(key) or []):
            if _is_static_image(url) and url not in urls:
                urls.append(url)
            if len(urls) >= limit:
                return urls
    return urls


def slugify(title: str, asin: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:48]
    suffix = re.sub(r"[^a-z0-9]", "", asin.lower())[-6:]
    return f"{base}-{suffix}"


def embed(text: str) -> list:
    r = httpx.post(
        f"{OLLAMA_URL}/api/embeddings",
        json={"model": "nomic-embed-text", "prompt": text[:1500]},
        timeout=30.0,
    )
    r.raise_for_status()
    return r.json()["embedding"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=500)
    parser.add_argument("--clear", action="store_true",
                        help="Delete non-default products before importing")
    args = parser.parse_args()

    print("=" * 60)
    print(f"Amazon Products Seeder — target: {args.count} products")
    print("=" * 60)

    # --- DB ---
    print("\n[1/4] Connecting to PostgreSQL...")
    conn = psycopg2.connect(**DB)
    cur = conn.cursor()

    if args.clear:
        print("  Clearing non-default products...")
        cur.execute(
            """
            DELETE FROM products
            WHERE slug NOT LIKE ANY(%s)
            """,
            ([p + "%" for p in PROTECTED_SLUG_PREFIXES],),
        )
        conn.commit()
        print(f"  Done.")

    # Build existing slug set so we skip duplicates
    cur.execute("SELECT slug FROM products")
    existing_slugs = {row[0] for row in cur.fetchall()}
    print(f"  Existing products in DB: {len(existing_slugs)}")

    # --- Qdrant ---
    print("\n[2/4] Connecting to Qdrant...")
    from qdrant_client import QdrantClient
    from qdrant_client.models import PointStruct
    qdrant = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT, timeout=10)

    # --- Stream dataset ---
    print("\n[3/4] Fetching Amazon Electronics dataset from HuggingFace (parquet)...")
    import pyarrow.parquet as pq
    from huggingface_hub import list_repo_files, hf_hub_download

    REPO_ID = "McAuley-Lab/Amazon-Reviews-2023"
    print("  Listing dataset files...")
    all_files = list(list_repo_files(REPO_ID, repo_type="dataset"))
    parquet_files = sorted(
        f for f in all_files
        if "Electronics" in f and f.endswith(".parquet") and "meta_" in f
    )
    if not parquet_files:
        # Show what IS available so user can debug
        print("  No Electronics parquet found. Available files (first 20):")
        for f in all_files[:20]:
            print("   ", f)
        sys.exit(1)

    print(f"  Found {len(parquet_files)} file(s): {parquet_files[:3]}")

    def iter_parquet_items(repo_files):
        for repo_path in repo_files:
            print(f"  Downloading {repo_path} ...")
            local = hf_hub_download(
                repo_id=REPO_ID,
                filename=repo_path,
                repo_type="dataset",
            )
            pf = pq.ParquetFile(local)
            for batch in pf.iter_batches(batch_size=500):
                tbl = batch.to_pydict()
                n = len(tbl.get("title", []))
                for i in range(n):
                    yield {k: v[i] for k, v in tbl.items()}

    collected = []
    seen_slugs = set(existing_slugs)
    scanned = 0

    for item in iter_parquet_items(parquet_files):
        scanned += 1
        if len(collected) >= args.count:
            break

        title = (item.get("title") or "").strip()
        if not title or len(title) < 8:
            continue

        asin = item.get("parent_asin") or ""
        if not asin:
            continue

        img = best_image(item.get("images"))
        if not img:
            continue

        price_cents = parse_price_cents(item.get("price"))
        if not price_cents:
            continue

        category = detect_category(title, item.get("categories") or [])
        if not category:
            continue

        slug = slugify(title, asin)
        if slug in seen_slugs:
            continue
        seen_slugs.add(slug)

        brand = str(item.get("store") or "").strip()
        if not brand:
            details = item.get("details") or {}
            brand = str(details.get("Brand") or details.get("brand") or "").strip()
        brand = brand[:100] or "Unknown"

        feats = item.get("features") or []
        desc_parts = item.get("description") or []
        if isinstance(feats, list):
            desc = " ".join(str(f) for f in feats if f)[:800]
        else:
            desc = str(feats)[:800]
        if not desc and isinstance(desc_parts, list):
            desc = " ".join(str(d) for d in desc_parts if d)[:800]
        if not desc:
            desc = title

        rating = str(round(float(item.get("average_rating") or 4.0), 1))
        gallery = gallery_urls(item.get("images"))
        if not gallery:
            gallery = [img]

        collected.append({
            "slug": slug,
            "title": title[:255],
            "brand": brand,
            "category": category,
            "description": desc,
            "price_cents": price_cents,
            "rating": rating,
            "image_url": img,
            "gallery": gallery,
        })

        if len(collected) % 50 == 0:
            print(f"  Collected {len(collected)}/{args.count}  (scanned {scanned} items)...")

    print(f"\n  Collected {len(collected)} products after scanning {scanned} items.")

    # --- Insert + index ---
    print(f"\n[4/4] Inserting into PostgreSQL and indexing in Qdrant...")
    inserted = 0
    skipped = 0

    for i, p in enumerate(collected):
        try:
            cur.execute(
                """
                INSERT INTO products
                  (slug, title, brand, category, description, price_cents, rating, image_url, featured, stock_status)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                RETURNING id
                """,
                (p["slug"], p["title"], p["brand"], p["category"], p["description"],
                 p["price_cents"], p["rating"], p["image_url"], False, "in_stock"),
            )
            product_id = cur.fetchone()[0]

            for idx, url in enumerate(p["gallery"]):
                cur.execute(
                    """
                    INSERT INTO product_media (product_id, media_type, url, thumbnail_url, alt_text, position)
                    VALUES (%s,%s,%s,%s,%s,%s)
                    """,
                    (product_id, "image", url, url, f"{p['title'][:60]} view {idx+1}", idx),
                )

            conn.commit()

            # Qdrant embedding
            try:
                vec = embed(f"{p['title']} {p['brand']} {p['category']} {p['description'][:300]}")
                qdrant.upsert(
                    collection_name=COLLECTION,
                    points=[PointStruct(
                        id=product_id,
                        vector=vec,
                        payload={
                            "title": p["title"],
                            "brand": p["brand"],
                            "category": p["category"],
                            "price_cents": p["price_cents"],
                            "featured": False,
                        },
                    )],
                )
            except Exception as e:
                print(f"  [warn] Qdrant index failed for {p['slug']}: {e}")

            inserted += 1
            if inserted % 25 == 0:
                pct = int(inserted / len(collected) * 100)
                print(f"  [{pct:3d}%] {inserted}/{len(collected)} inserted...")

        except Exception as e:
            conn.rollback()
            skipped += 1
            if skipped <= 5:
                print(f"  [warn] DB insert failed ({p['slug']}): {e}")

    cur.close()
    conn.close()

    print("\n" + "=" * 60)
    print(f"Done!  Inserted: {inserted}  |  Skipped: {skipped}")
    print(f"Your product catalog now has real Amazon images.")
    print("=" * 60)


if __name__ == "__main__":
    main()
