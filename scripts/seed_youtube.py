#!/usr/bin/env python3
"""
Attach YouTube video URLs to products via YouTube Data API v3.

Usage (inside Docker):
    docker exec fastapi-course-main-api-1 python /app/scripts/seed_youtube.py

Quota: 10,000 units/day free. Each search = 100 units = 100 searches/day max.
Run this script daily to gradually build video coverage across all products.
"""

import os
import sys
import time
import urllib.request
import urllib.parse
import json

try:
    import psycopg2
except ImportError:
    print("ERROR: pip install psycopg2-binary")
    sys.exit(1)

# ── Config ────────────────────────────────────────────────────────────────────

YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "")
DB = dict(
    host=os.getenv("DATABASE_HOSTNAME", "localhost"),
    port=int(os.getenv("DATABASE_PORT", "5432")),
    dbname=os.getenv("DATABASE_NAME", "postgres"),
    user=os.getenv("DATABASE_USERNAME", "postgres"),
    password=os.getenv("DATABASE_PASSWORD", "123456789"),
)

SEARCHES_PER_RUN = 90        # stay safely under 100/day quota
DELAY_BETWEEN    = 1.2       # seconds between API calls
YT_SEARCH_URL    = "https://www.googleapis.com/youtube/v3/search"


# ── YouTube search ────────────────────────────────────────────────────────────

def search_youtube(query: str) -> str | None:
    params = urllib.parse.urlencode({
        "part":       "snippet",
        "q":          query,
        "type":       "video",
        "maxResults": 1,
        "key":        YOUTUBE_API_KEY,
    })
    url = f"{YT_SEARCH_URL}?{params}"
    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            data = json.loads(resp.read().decode())
        items = data.get("items", [])
        if items:
            video_id = items[0]["id"]["videoId"]
            return f"https://www.youtube.com/embed/{video_id}"
    except Exception as e:
        print(f"  YouTube API error: {e}")
    return None


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    print(f"Connecting to {DB['host']}:{DB['port']} ...")
    try:
        conn = psycopg2.connect(**DB)
    except Exception as e:
        print(f"ERROR: {e}")
        sys.exit(1)

    cur = conn.cursor()

    # Products that don't yet have a video in product_media
    cur.execute("""
        SELECT p.id, p.title, p.brand, p.category
        FROM products p
        WHERE NOT EXISTS (
            SELECT 1 FROM product_media pm
            WHERE pm.product_id = p.id AND pm.media_type = 'video'
        )
        ORDER BY p.id
        LIMIT %s
    """, (SEARCHES_PER_RUN,))

    products = cur.fetchall()
    print(f"Found {len(products)} products without video. Searching YouTube...\n")

    attached = 0
    failed   = 0

    for product_id, title, brand, category in products:
        query = f"{title} {brand} product review"
        video_url = search_youtube(query)

        if video_url:
            # Get next position for this product's media
            cur.execute(
                "SELECT COALESCE(MAX(position), -1) + 1 FROM product_media WHERE product_id = %s",
                (product_id,)
            )
            pos = cur.fetchone()[0]

            cur.execute("""
                INSERT INTO product_media (product_id, media_type, url, position)
                VALUES (%s, 'video', %s, %s)
            """, (product_id, video_url, pos))
            conn.commit()
            attached += 1
            print(f"  [{attached}] {title[:60]} -> {video_url}")
        else:
            failed += 1
            print(f"  [skip] {title[:60]}")

        time.sleep(DELAY_BETWEEN)

    cur.close()
    conn.close()
    print(f"\nDone! {attached} videos attached, {failed} failed.")
    print("Run again tomorrow to cover more products (quota resets at midnight PT).")


if __name__ == "__main__":
    main()
