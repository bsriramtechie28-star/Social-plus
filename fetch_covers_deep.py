"""
Deeper Open Library search for the 1,141 remaining books without covers.
- searches title+author, title-only, author-only
- uses up to 10 OL results per query
- also tries the OLID work endpoint to find covers not in search index
- 12 parallel threads

Usage: python fetch_covers_deep.py
"""

import time
import urllib.parse
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

API_BASE   = "http://127.0.0.1:8000"
OL_SEARCH  = "https://openlibrary.org/search.json"
OL_COVER   = "https://covers.openlibrary.org/b/id/{id}-M.jpg"
OL_WORK    = "https://openlibrary.org{key}.json"
WORKERS    = 12
BATCH_SIZE = 100

log_file = open("cover_deep_log.txt", "w", buffering=1)

def log(msg: str):
    print(msg, flush=True)
    log_file.write(msg + "\n")
    log_file.flush()


def search_ol(query: str, limit: int = 10) -> list:
    try:
        r = requests.get(
            OL_SEARCH,
            params={"q": query, "fields": "cover_i,key", "limit": limit},
            timeout=14,
        )
        if r.ok:
            return r.json().get("docs", [])
    except Exception:
        pass
    return []


def cover_from_work(key: str) -> "str | None":
    """Fetch work JSON and return first cover URL if present."""
    try:
        r = requests.get(OL_WORK.format(key=key), timeout=10)
        if r.ok:
            covers = r.json().get("covers", [])
            for cid in covers:
                if cid and cid > 0:
                    return OL_COVER.format(id=cid)
    except Exception:
        pass
    return None


def fetch_cover(book: dict) -> "tuple[int, str | None]":
    title  = book["title"].strip()
    author = book["author"].strip()

    queries = [
        f"{title} {author}",
        title,
        author,
    ]
    # also try shortened title (first 4 words)
    short = " ".join(title.split()[:4])
    if short != title:
        queries.insert(1, short)

    seen_keys: set = set()

    for q in queries:
        docs = search_ol(q)
        for doc in docs:
            # direct cover ID
            cid = doc.get("cover_i")
            if cid:
                return book["id"], OL_COVER.format(id=cid)
            # fallback: fetch work endpoint
            key = doc.get("key", "")
            if key and key not in seen_keys:
                seen_keys.add(key)
                url = cover_from_work(key)
                if url:
                    return book["id"], url

    return book["id"], None


def push_batch(updates: list):
    try:
        resp = requests.patch(f"{API_BASE}/books/bulk-covers", json=updates, timeout=30)
        log(f"  Pushed {len(updates)} covers -> HTTP {resp.status_code}")
    except Exception as e:
        log(f"  Push failed: {e}")


def main():
    log("Fetching remaining books without covers...")
    r = requests.get(f"{API_BASE}/books/no-cover?limit=2000", timeout=30)
    if not r.ok:
        log(f"API error {r.status_code}: {r.text}")
        return

    books = r.json()
    total = len(books)
    log(f"Found {total} books — running deeper OL search ({WORKERS} threads)\n")

    pending: list = []
    found  = 0
    done   = 0
    start  = time.time()

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = {ex.submit(fetch_cover, b): b for b in books}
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
