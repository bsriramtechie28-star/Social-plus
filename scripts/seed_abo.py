#!/usr/bin/env python3
"""
Seed products from Amazon Berkeley Objects (ABO) dataset.

Usage (inside Docker):
    docker exec fastapi-course-main-api-1 python /app/scripts/seed_abo.py

Expects: Data/abo-listings.tar
Image URLs are built from Amazon CDN: https://m.media-amazon.com/images/I/{image_id}.jpg
"""

import gzip
import json
import os
import re
import sys
import tarfile
from pathlib import Path

try:
    import psycopg2
except ImportError:
    print("ERROR: pip install psycopg2-binary")
    sys.exit(1)

# ── Config ────────────────────────────────────────────────────────────────────

DB = dict(
    host=os.getenv("DATABASE_HOSTNAME", "localhost"),
    port=int(os.getenv("DATABASE_PORT", "5432")),
    dbname=os.getenv("DATABASE_NAME", "postgres"),
    user=os.getenv("DATABASE_USERNAME", "postgres"),
    password=os.getenv("DATABASE_PASSWORD", "123456789"),
)

TAR_PATH  = Path("/app/Data/abo-listings.tar")
CDN       = "https://m.media-amazon.com/images/I"
LIMIT     = 100_000
BATCH     = 300

# ── Category mapping from ABO product_type ────────────────────────────────────

PRODUCT_TYPE_MAP = {
    "HEADPHONES":          "audio",
    "SPEAKER":             "audio",
    "EARPHONES":           "audio",
    "BLUETOOTH_SPEAKER":   "audio",
    "SOUNDBAR":            "audio",
    "HEADSET":             "audio",
    "LAPTOP":              "laptop",
    "NOTEBOOK_COMPUTER":   "laptop",
    "KEYBOARD":            "keyboard",
    "COMPUTER_KEYBOARD":   "keyboard",
    "MOUSE":               "mouse",
    "COMPUTER_MOUSE":      "mouse",
    "MONITOR":             "monitor",
    "COMPUTER_MONITOR":    "monitor",
    "ROUTER":              "networking",
    "NETWORK_ROUTER":      "networking",
    "OFFICE_CHAIR":        "chair",
    "GAMING_CHAIR":        "chair",
    "DESK":                "desk",
    "COMPUTER_DESK":       "desk",
    "WEBCAM":              "camera",
    "CAMERA":              "camera",
    "HARD_DRIVE":          "storage",
    "SSD":                 "storage",
    "USB_DRIVE":           "storage",
    "USB_HUB":             "dock",
    "DOCKING_STATION":     "dock",
    "DESKTOP_COMPUTER":    "desktop",
    "MINI_PC":             "desktop",
}

# Fallback: keyword match on product_type string
KEYWORD_MAP = [
    ("audio",      ["headphone", "speaker", "earphone", "earbud", "soundbar", "headset", "microphone"]),
    ("laptop",     ["laptop", "notebook"]),
    ("keyboard",   ["keyboard"]),
    ("mouse",      ["mouse"]),
    ("monitor",    ["monitor", "display"]),
    ("networking", ["router", "modem", "wifi", "network"]),
    ("chair",      ["chair"]),
    ("desk",       ["desk"]),
    ("camera",     ["camera", "webcam"]),
    ("storage",    ["hard drive", "ssd", "storage", "flash", "usb drive"]),
    ("dock",       ["hub", "dock", "adapter"]),
    ("desktop",    ["desktop", "mini pc", "computer"]),
]

# Price ranges by category (cents)
PRICE_RANGES = {
    "audio":      (1999,  39999),
    "laptop":     (49999, 199999),
    "keyboard":   (2999,  19999),
    "mouse":      (1999,  12999),
    "monitor":    (19999, 79999),
    "networking": (2999,  19999),
    "chair":      (9999,  49999),
    "desk":       (14999, 79999),
    "camera":     (4999,  29999),
    "storage":    (1499,  19999),
    "dock":       (1999,  14999),
    "desktop":    (39999, 149999),
}


def map_category(product_type: str) -> str:
    pt = (product_type or "").upper().strip()
    if pt in PRODUCT_TYPE_MAP:
        return PRODUCT_TYPE_MAP[pt]
    ptl = pt.lower()
    for cat, kws in KEYWORD_MAP:
        if any(kw in ptl for kw in kws):
            return cat
    return "audio"


def price_for(category: str, item_id: str) -> int:
    lo, hi = PRICE_RANGES.get(category, (999, 9999))
    seed = sum(ord(c) for c in item_id)
    return lo + (seed % (hi - lo))


def get_en(items: list, field="value") -> str:
    if not items:
        return ""
    en = next((i for i in items if str(i.get("language_tag", "")).startswith("en")), None)
    val = (en or items[0]).get(field, "")
    return str(val).strip() if val else ""


def img_url(image_id: str) -> str:
    return f"{CDN}/{image_id}.jpg"


def slugify(text: str, uid: int) -> str:
    s = re.sub(r"[^\w\s-]", "", (text or "").lower())
    s = re.sub(r"[\s_]+", "-", s).strip("-")[:80]
    return f"{s}-{uid}"


def iter_listings(tar_path: Path):
    with tarfile.open(tar_path, "r") as tar:
        for member in tar.getmembers():
            if member.name.startswith("listings/metadata/") and member.name.endswith(".json.gz"):
                f = tar.extractfile(member)
                if f is None:
                    continue
                with gzip.open(f, "rt", encoding="utf-8") as gz:
                    for line in gz:
                        line = line.strip()
                        if line:
                            try:
                                yield json.loads(line)
                            except json.JSONDecodeError:
                                pass


def main():
    if not TAR_PATH.exists():
        print(f"ERROR: {TAR_PATH} not found")
        sys.exit(1)

    print(f"Connecting to database at {DB['host']}:{DB['port']} ...")
    try:
        conn = psycopg2.connect(**DB)
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

    cur = conn.cursor()
    inserted = 0
    skipped  = 0

    print(f"Reading {TAR_PATH.name} ...")

    for item in iter_listings(TAR_PATH):
        if inserted >= LIMIT:
            break
        try:
            item_id  = item.get("item_id", "")
            title    = get_en(item.get("item_name", []))
            brand    = get_en(item.get("brand", [])) or "Unknown"
            pt       = get_en(item.get("product_type", []))
            desc     = " ".join(
                get_en([bp]) for bp in item.get("bullet_point", []) if get_en([bp])
            )[:3000]

            if not title or not item_id:
                skipped += 1
                continue

            category  = map_category(pt)
            price_c   = price_for(category, item_id)
            main_img  = item.get("main_image_id", "")
            other_imgs = item.get("other_image_id", []) or []

            all_imgs = []
            if main_img:
                all_imgs.append(img_url(main_img))
            for oid in (other_imgs if isinstance(other_imgs, list) else []):
                all_imgs.append(img_url(oid))
            all_imgs = all_imgs[:4]

            image_url = all_imgs[0] if all_imgs else None
            slug      = slugify(title, inserted + 1)

            cur.execute("""
                INSERT INTO products
                    (slug, title, brand, category, description, price_cents,
                     rating, image_url, stock_status, featured)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'in_stock', FALSE)
                ON CONFLICT (slug) DO NOTHING
                RETURNING id
            """, (slug, title[:500], brand[:120], category, desc,
                  price_c, "4.0", image_url))

            row = cur.fetchone()
            if row:
                product_id = row[0]
                for pos, url in enumerate(all_imgs):
                    cur.execute("""
                        INSERT INTO product_media (product_id, media_type, url, position)
                        VALUES (%s, 'image', %s, %s)
                    """, (product_id, url, pos))
                inserted += 1
            else:
                skipped += 1

            if inserted % BATCH == 0 and inserted > 0:
                conn.commit()
                print(f"  {inserted:,} inserted  |  {skipped:,} skipped")

        except Exception as e:
            conn.rollback()
            skipped += 1
            if skipped <= 5:
                print(f"  skip — {e}")

    conn.commit()
    cur.close()
    conn.close()
    print(f"\nDone! {inserted:,} ABO products inserted, {skipped:,} skipped.")


if __name__ == "__main__":
    main()
