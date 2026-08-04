"""
Parallel cover fetcher — 10 threads hitting Open Library simultaneously.
Runs on Windows (not Docker). Logs progress to cover_fetch_log.txt.

Usage:  python fetch_covers_local.py
"""

import time
import threading
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed

API_BASE   = "http://127.0.0.1:8000"
OL_SEARCH  = "https://openlibrary.org/search.json"
OL_COVER   = "https://covers.openlibrary.org/b/id/{id}-M.jpg"
WORKERS    = 10
BATCH_SIZE = 100

LOG_FILE = open("cover_fetch_log.txt", "w", buffering=1)
_lock    = threading.Lock()   # guards _counter and pending_updates only
_log_lock = threading.Lock()  # separate lock for I/O so log() is never called inside _lock
_counter = {"found": 0, "not_found": 0, "done": 0}

def log(msg: str):
    with _log_lock:
        print(msg, flush=True)
        LOG_FILE.write(msg + "\n")
        LOG_FILE.flush()


def fetch_cover(book: dict) -> tuple[int, str | None]:
    """Return (book_id, cover_url_or_None)."""
    title  = book["title"]
    author = book["author"]
    for query in [f"{title} {author}", title]:
        try:
            r = requests.get(
                OL_SEARCH,
                params={"q": query, "fields": "cover_i", "limit": 3},
                timeout=12,
            )
            if r.ok:
                for doc in r.json().get("docs", []):
                    cid = doc.get("cover_i")
                    if cid:
                        return book["id"], OL_COVER.format(id=cid)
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
    log("Fetching books without covers from API...")
    r = requests.get(f"{API_BASE}/books/no-cover?limit=2000", timeout=30)
    if not r.ok:
        log(f"API error {r.status_code}: {r.text}")
        return
    books = r.json()
    total = len(books)
    log(f"Found {total} books to cover\n")

    pending_updates: list[dict] = []
    start = time.time()

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        futures = {ex.submit(fetch_cover, b): b for b in books}
        for future in as_completed(futures):
            book_id, cover_url = future.result()
            with _lock:
                _counter["done"] += 1
                if cover_url:
                    _counter["found"] += 1
                    pending_updates.append({"id": str(book_id), "cover_url": cover_url})
                else:
                    _counter["not_found"] += 1

                done        = _counter["done"]
                found       = _counter["found"]
                should_log  = (done % 50 == 0 or done == total)
                batch_ready = len(pending_updates) >= BATCH_SIZE
                batch       = pending_updates[:] if batch_ready else []
                if batch_ready:
                    pending_updates.clear()

            # log and push OUTSIDE the lock to avoid deadlock
            if should_log:
                    elapsed = time.time() - start
                    rate    = done / elapsed if elapsed > 0 else 0
                    eta     = (total - done) / rate if rate > 0 else 0
                    log(f"  [{done}/{total}  {done/total*100:.0f}%]  "
                        f"found: {found}  ETA: {eta:.0f}s")

            if batch:
                    threading.Thread(target=push_batch, args=(batch,), daemon=True).start()

    if pending_updates:
        push_batch(pending_updates)

    elapsed = time.time() - start
    log(f"\nDone in {elapsed:.0f}s  |  Covers found: {_counter['found']}  |  "
        f"Still missing: {_counter['not_found']}")
    LOG_FILE.close()


if __name__ == "__main__":
    main()
