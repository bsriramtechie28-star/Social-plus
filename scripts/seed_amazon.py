#!/usr/bin/env python3
"""
Seed products from McAuley Lab Amazon parquet file into PostgreSQL.

Usage:
    pip install pandas pyarrow psycopg2-binary
    python scripts/seed_amazon.py

Expects the parquet file at: Data/full-00000-of-00010.parquet
Connects to localhost:5432 (PostgreSQL exposed by Docker).
"""

import re
import sys
from pathlib import Path

try:
    import pandas as pd
except ImportError:
    print("ERROR: Run:  pip install pandas pyarrow psycopg2-binary")
    sys.exit(1)

try:
    import psycopg2
except ImportError:
    print("ERROR: Run:  pip install psycopg2-binary")
    sys.exit(1)

# ── Config ────────────────────────────────────────────────────────────────────

import os
DB = dict(
    host=os.getenv("DATABASE_HOSTNAME", "localhost"),
    port=int(os.getenv("DATABASE_PORT", "5432")),
    dbname=os.getenv("DATABASE_NAME", "postgres"),
    user=os.getenv("DATABASE_USERNAME", "postgres"),
    password=os.getenv("DATABASE_PASSWORD", "123456789"),
)

PARQUET = Path(__file__).parent.parent / "Data" / "full-00000-of-00010.parquet"

BATCH_SIZE = 200   # commit every N rows
LIMIT      = 50_000  # max products to insert from this file

# ── Category detection ────────────────────────────────────────────────────────

CATEGORY_KEYWORDS = [
    ("laptop",     ["laptop", "notebook", "macbook", "chromebook", "ultrabook"]),
    ("audio",      ["headphone", "earphone", "earbud", "airpod", "headset", "speaker", "earpiece", "in-ear"]),
    ("keyboard",   ["keyboard", "keycap", "keyswitch", "mechanical key"]),
    ("mouse",      ["mouse", " mice ", "trackpad", "trackball"]),
    ("monitor",    ["monitor", "display", "lcd", "oled screen", "gaming screen"]),
    ("networking", ["router", "modem", "wifi", "wi-fi", "access point", "network switch", "ethernet"]),
    ("chair",      ["office chair", "gaming chair", "ergonomic chair", "desk chair"]),
    ("desk",       ["standing desk", "desk mat", "monitor stand", "monitor mount", "laptop stand", "arm mount"]),
    ("camera",     ["webcam", "action camera", "security camera", "dashcam", "ip camera"]),
    ("storage",    ["ssd", "hard drive", "hdd", "nvme", "flash drive", "usb drive", "memory card", "microsd"]),
    ("dock",       ["usb hub", "docking station", "dock", "adapter", "dongle", "type-c hub"]),
    ("desktop",    ["desktop pc", "mini pc", "all-in-one", "imac", "tower pc", "gaming pc"]),
]

def map_category(title: str) -> str:
    t = (title or "").lower()
    for cat, keywords in CATEGORY_KEYWORDS:
        if any(kw in t for kw in keywords):
            return cat
    return "audio"  # default for Electronics dataset


def slugify(text: str, uid: int) -> str:
    s = re.sub(r"[^\w\s-]", "", (text or "").lower())
    s = re.sub(r"[\s_]+", "-", s).strip("-")[:80]
    return f"{s}-{uid}"


def extract_images(images_val) -> list:
    try:
        if images_val is None:
            return []
        # pandas/numpy arrays need explicit length check
        items = list(images_val) if hasattr(images_val, "__iter__") else []
        if len(items) == 0:
            return []
        urls = []
        for img in items:
            if isinstance(img, dict):
                url = img.get("hi_res") or img.get("large") or img.get("thumb")
                if url and isinstance(url, str) and url.startswith("http"):
                    urls.append(url)
        return urls[:4]
    except Exception:
        return []


def safe_str(val, maxlen=500) -> str:
    if val is None:
        return ""
    if isinstance(val, list):
        val = " ".join(str(v) for v in val)
    return str(val).strip()[:maxlen]


def main():
    if not PARQUET.exists():
        print(f"ERROR: File not found: {PARQUET}")
        print("Expected path:", PARQUET.resolve())
        sys.exit(1)

    print(f"Reading {PARQUET.name} ...")
    df = pd.read_parquet(PARQUET)
    print(f"Loaded {len(df):,} rows")
    print(f"Columns: {list(df.columns)}\n")

    # ── Filter: need a title and a positive price ─────────────────────────────
    df = df[df["title"].notna() & (df["title"].astype(str).str.strip() != "")]
    df["price"] = pd.to_numeric(df["price"], errors="coerce")
    df = df[df["price"].notna() & (df["price"] > 0)]
    df = df.head(LIMIT).reset_index(drop=True)
    print(f"After filter: {len(df):,} products to insert\n")

    # ── Connect ───────────────────────────────────────────────────────────────
    try:
        conn = psycopg2.connect(**DB)
    except Exception as e:
        print(f"ERROR: Cannot connect to PostgreSQL: {e}")
        print("Make sure Docker is running:  docker compose -f docker-compose-dev.yml up -d postgres")
        sys.exit(1)

    cur = conn.cursor()
    inserted = 0
    skipped  = 0

    for idx, row in df.iterrows():
        try:
            title       = safe_str(row.get("title"), 500)
            brand       = safe_str(row.get("store") or row.get("brand") or "Unknown", 120)
            if not brand or brand.lower() in ("", "unknown", "nan"):
                brand = "Unknown"
            price_raw   = row.get("price", 9.99)
            price_cents = max(99, int(float(price_raw) * 100))
            rating_raw  = row.get("average_rating", 4.0)
            rating      = f"{float(rating_raw):.1f}"[:10]
            description = safe_str(row.get("description") or row.get("features"), 3000)
            category    = map_category(title)
            images      = extract_images(row.get("images"))
            image_url   = images[0] if images else None

            slug = slugify(title, inserted + 1)

            cur.execute("""
                INSERT INTO products
                    (slug, title, brand, category, description, price_cents,
                     rating, image_url, stock_status, featured)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'in_stock', FALSE)
                ON CONFLICT (slug) DO NOTHING
                RETURNING id
            """, (slug, title, brand, category, description, price_cents,
                  rating, image_url))

            result = cur.fetchone()
            if result:
                product_id = result[0]
                for pos, img_url in enumerate(images):
                    cur.execute("""
                        INSERT INTO product_media
                            (product_id, media_type, url, position)
                        VALUES (%s, 'image', %s, %s)
                    """, (product_id, img_url, pos))
                inserted += 1
            else:
                skipped += 1

            if inserted % BATCH_SIZE == 0 and inserted > 0:
                conn.commit()
                print(f"  {inserted:,} inserted  |  {skipped:,} skipped")

        except Exception as e:
            conn.rollback()
            skipped += 1
            if skipped <= 5:
                print(f"  [row {idx}] skip — {e}")

    conn.commit()
    cur.close()
    conn.close()

    print(f"\nDone! {inserted:,} products inserted, {skipped:,} skipped.")


if __name__ == "__main__":
    main()
