#!/usr/bin/env python3
"""Replace .gif product image URLs with .jpg equivalents."""
import os
import psycopg2

conn = psycopg2.connect(
    host=os.getenv("DATABASE_HOSTNAME", "postgres"),
    dbname=os.getenv("DATABASE_NAME", "postgres"),
    user=os.getenv("DATABASE_USERNAME", "postgres"),
    password=os.getenv("DATABASE_PASSWORD", "123456789"),
)
cur = conn.cursor()

cur.execute("SELECT id, image_url FROM products WHERE image_url LIKE '%.gif'")
rows = cur.fetchall()
print(f"Products with GIF image_url: {len(rows)}")
for pid, url in rows:
    fixed = url[:-4] + ".jpg"
    cur.execute("UPDATE products SET image_url = %s WHERE id = %s", (fixed, pid))

cur.execute(
    "SELECT id, url, thumbnail_url FROM product_media WHERE url LIKE '%.gif' OR thumbnail_url LIKE '%.gif'"
)
media_rows = cur.fetchall()
print(f"Media rows with GIF: {len(media_rows)}")
for mid, url, thumb in media_rows:
    fixed_url = url[:-4] + ".jpg" if url and url.endswith(".gif") else url
    fixed_thumb = thumb[:-4] + ".jpg" if thumb and thumb.endswith(".gif") else thumb
    cur.execute(
        "UPDATE product_media SET url = %s, thumbnail_url = %s WHERE id = %s",
        (fixed_url, fixed_thumb, mid),
    )

conn.commit()
cur.close()
conn.close()
print("Done — all GIF URLs replaced with .jpg")
