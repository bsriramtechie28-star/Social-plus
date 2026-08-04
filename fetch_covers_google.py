"""
Fetches book covers from Google Books for the ~1163 books still missing covers.
Runs on Windows (not inside Docker). Logs to cover_google_log.txt.

Usage:  python fetch_covers_google.py
"""

import re
import time
import requests

API_BASE     = "http://127.0.0.1:8000"
GOOGLE_BOOKS = "https://www.googleapis.com/books/v1/volumes"
SLEEP        = 0.6    # ~100 req/min — safe without API key
BATCH_SIZE   = 50

log_file = open("cover_google_log.txt", "w", buffering=1)

def log(msg: str):
    print(msg, flush=True)
    log_file.write(msg + "\n")
    log_file.flush()


def fetch_google_cover(title: str, author: str) -> "str | None":
    """Try two queries against Google Books; return thumbnail URL or None."""
    queries = [
        f"intitle:{title} inauthor:{author}",
        f"intitle:{title}",
    ]
    for q in queries:
        for attempt in range(3):
            try:
                r = requests.get(
                    GOOGLE_BOOKS,
                    params={"q": q, "maxResults": 1,
                            "fields": "items/volumeInfo/imageLinks"},
                    timeout=10,
                )
                if r.status_code == 429:
                    wait = 20 * (attempt + 1)
                    log(f"    429 rate-limited — sleeping {wait}s")
                    time.sleep(wait)
                    continue
                if r.ok:
                    items = r.json().get("items", [])
                    if items:
                        links = items[0].get("volumeInfo", {}).get("imageLinks", {})
                        url = links.get("thumbnail") or links.get("smallThumbnail", "")
                        if url:
                            # Upgrade to larger image and force HTTPS
                            url = url.replace("http://", "https://")
                            url = re.sub(r"zoom=\d", "zoom=1", url)
                            return url
                break  # non-429 response — don't retry
            except Exception:
                time.sleep(2)
    return None


def main():
    log("Fetching books still missing covers from API...")
    r = requests.get(f"{API_BASE}/books/no-cover?limit=2000", timeout=30)
    if not r.ok:
        log(f"API error {r.status_code}: {r.text}")
        return

    books = r.json()
    total = len(books)
    log(f"Found {total} books without covers — querying Google Books\n")

    updates = []
    found   = 0
    start   = time.time()

    for i, book in enumerate(books, 1):
        url = fetch_google_cover(book["title"], book["author"])
        if url:
            updates.append({"id": str(book["id"]), "cover_url": url})
            found += 1

        if i % 50 == 0 or i == total:
            elapsed = time.time() - start
            rate    = i / elapsed if elapsed > 0 else 0
            eta     = int((total - i) / rate) if rate > 0 else 0
            log(f"  [{i}/{total}  {i/total*100:.0f}%]  found: {found}  ETA: {eta}s")

        if len(updates) >= BATCH_SIZE:
            resp = requests.patch(f"{API_BASE}/books/bulk-covers", json=updates, timeout=30)
            log(f"  Pushed {len(updates)} covers -> HTTP {resp.status_code}")
            updates.clear()

        time.sleep(SLEEP)

    if updates:
        resp = requests.patch(f"{API_BASE}/books/bulk-covers", json=updates, timeout=30)
        log(f"  Pushed {len(updates)} covers -> HTTP {resp.status_code}")

    elapsed = int(time.time() - start)
    log(f"\nDone in {elapsed}s  |  Covers found: {found}  |  Still missing: {total - found}")
    log_file.close()


if __name__ == "__main__":
    main()
