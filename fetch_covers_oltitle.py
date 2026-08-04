"""
Uses Open Library's title-based cover endpoint to find covers for books
that the search API missed. No API key, no rate limits, runs in parallel.

  https://covers.openlibrary.org/b/title/{title}-M.jpg
  → real cover if response > 500 bytes, blank placeholder if 43 bytes

Usage: python fetch_covers_oltitle.py
"""

import time
import urllib.parse
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

API_BASE   = "http://127.0.0.1:8000"
OL_COVER_T = "https://covers.openlibrary.org/b/title/{title}-M.jpg"
WORKERS    = 12
BATCH_SIZE = 100
MIN_BYTES  = 500   # < 500 = OL blank placeholder (43 bytes)

log_file = open("cover_oltitle_log.txt", "w", buffering=1)

def log(msg: str):
    print(msg, flush=True)
    log_file.write(msg + "\n")
    log_file.flush()


def check_ol_title_cover(book: dict) -> "tuple[int, str | None]":
    """Return (book_id, cover_url) or (book_id, None) if no real cover found."""
    title = book["title"].strip()

    # Try full title first, then first 5 words (catches subtitles mismatch)
    short_title = " ".join(title.split()[:5])
    attempts = [title, short_title] if short_title != title else [title]

    for t in attempts:
        url = OL_COVER_T.format(title=urllib.parse.quote(t))
        try:
            r = requests.get(url, allow_redirects=True, timeout=12)
            if r.ok and len(r.content) > MIN_BYTES:
                return book["id"], url
        except Exception:
            pass

    return book["id"], None


def push_batch(updates: list[dict]):
    try:
        resp = requests.patch(f"{API_BASE}/books/bulk-covers", json=updates, timeout=30)
        log(f"  Pushed {len(updates)} covers -> HTTP {resp.status_code}")
    except Exception as e:
        log(f"  Push failed: {e}")


def main():
    log("Fetching books still missing covers...")
    r = requests.get(f"{API_BASE}/books/no-cover?limit=2000", timeout=30)
    if not r.ok:
        log(f"API error {r.status_code}: {r.text}")
        return

    books = r.json()
    total = len(books)
    log(f"Found {total} books — checking Open Library title covers ({WORKERS} threads)\n")

    pending: list[dict] = []
    found   = 0
    done    = 0
    start   = time.time()

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = {ex.submit(check_ol_title_cover, b): b for b in books}
        for future in as_completed(futures):
            book_id, cover_url = future.result()
            done += 1

            if cover_url:
                found += 1
                pending.append({"id": str(book_id), "cover_url": cover_url})

            if done % 50 == 0 or done == total:
                elapsed = time.time() - start
                rate    = done / elapsed if elapsed > 0 else 0
                eta     = int((total - done) / rate) if rate > 0 else 0
                log(f"  [{done}/{total}  {done/total*100:.0f}%]  found: {found}  ETA: {eta}s")

            if len(pending) >= BATCH_SIZE:
                push_batch(pending[:])
                pending.clear()

    if pending:
        push_batch(pending)

    elapsed = int(time.time() - start)
    log(f"\nDone in {elapsed}s  |  New covers found: {found}  |  Still missing: {total - found}")
    log_file.close()


if __name__ == "__main__":
    main()
