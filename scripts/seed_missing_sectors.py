"""
Seeds 150 books per under-represented sector directly into PostgreSQL.
Fetches from Open Library (free, no key required).
Run inside Docker: docker exec fastapi-course-main-api-1 python /app/scripts/seed_missing_sectors.py
"""

import random
import string
import sys
import time

import requests

sys.path.insert(0, "/app")
from app.database import SessionLocal
from app import models

OPEN_LIBRARY_URL = "https://openlibrary.org/search.json"
COVER_URL = "https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"
TARGET = 150
PAGE_SIZE = 100
SLEEP = 0.4

SECTORS = [
    ("ai-ml",             "artificial intelligence machine learning deep learning"),
    ("data-science",      "data science statistics analytics python"),
    ("web-development",   "web development javascript html css react"),
    ("mobile-development","mobile development android ios swift kotlin"),
    ("cloud-computing",   "cloud computing AWS Azure DevOps kubernetes"),
    ("cybersecurity",     "cybersecurity network security hacking cryptography"),
    ("blockchain",        "blockchain cryptocurrency bitcoin ethereum"),
    ("mathematics",       "mathematics algebra calculus linear algebra"),
    ("music-audio",       "music theory audio production sound recording"),
    ("photography",       "photography digital camera lighting composition"),
    ("space-astronomy",   "astronomy space physics cosmology universe"),
    ("literature",        "literature fiction novel classic poetry"),
    ("product-management","product management agile scrum startup"),
    ("fitness-sports",    "fitness exercise sports training workout"),
    ("travel-culture",    "travel culture adventure destinations guide"),
]

# How many already exist per sector — filled at runtime
CURRENT_COUNTS: dict[str, int] = {}


def _rand_isbn(existing: set[str]) -> str:
    while True:
        isbn = "978" + "".join(random.choices(string.digits, k=10))
        if isbn not in existing:
            return isbn


def fetch_books(keyword: str, need: int) -> list[dict]:
    collected: list[dict] = []
    seen_titles: set[str] = set()
    page = 1

    while len(collected) < need:
        docs = []
        for attempt in range(4):
            try:
                resp = requests.get(
                    OPEN_LIBRARY_URL,
                    params={"q": keyword, "fields": "title,author_name,cover_i", "limit": PAGE_SIZE, "page": page},
                    timeout=30,
                )
                resp.raise_for_status()
                docs = resp.json().get("docs", [])
                break
            except Exception as exc:
                wait = 3 * (attempt + 1)
                print(f"    [!] page {page} attempt {attempt+1} error: {exc} — retrying in {wait}s")
                time.sleep(wait)
        else:
            print(f"    [!] page {page} failed after 4 attempts, stopping")
            break

        if not docs:
            break

        for doc in docs:
            title = (doc.get("title") or "").strip()
            if not title or title in seen_titles:
                continue
            authors = doc.get("author_name") or []
            cover_id = doc.get("cover_i")
            collected.append({
                "title":     title,
                "author":    authors[0] if authors else "Unknown Author",
                "image_url": COVER_URL.format(cover_id=cover_id) if cover_id else None,
            })
            seen_titles.add(title)
            if len(collected) >= need:
                break

        print(f"    page {page}: {len(docs)} results | collected {len(collected)}/{need}")
        if len(docs) < PAGE_SIZE or len(collected) >= need:
            break
        page += 1
        time.sleep(SLEEP)

    return collected


def main() -> None:
    db = SessionLocal()
    try:
        # Load existing titles and ISBNs once
        existing_titles: set[str] = {r[0] for r in db.query(models.Book.title).all()}
        existing_isbns: set[str]  = {r[0] for r in db.query(models.Book.isbn).all()}

        from sqlalchemy import func
        counts = {r[0]: r[1] for r in db.query(models.Book.sector, func.count(models.Book.id)).group_by(models.Book.sector).all()}

        total_added = 0
        for slug, keyword in SECTORS:
            current = counts.get(slug, 0)
            need = max(0, TARGET - current)
            print(f"\n[{slug}] has {current} books — fetching {need} more")
            if need == 0:
                print("  Already at target, skipping.")
                continue

            raw = fetch_books(keyword, need + 40)  # fetch extra to cover title duplicates
            batch = []
            for item in raw:
                if item["title"] in existing_titles:
                    continue
                isbn = _rand_isbn(existing_isbns)
                existing_isbns.add(isbn)
                existing_titles.add(item["title"])
                batch.append(models.Book(
                    title=item["title"],
                    author=item["author"],
                    description=None,
                    isbn=isbn,
                    price_cents=int(round(random.uniform(12.99, 89.99) * 100)),
                    rating=str(round(random.uniform(3.5, 5.0), 1)),
                    sector=slug,
                    cover_url=item["image_url"],
                    delivery_type=random.choice(["digital", "physical", "both"]),
                    file_url=None,
                ))
                if len(batch) >= need:
                    break

            if batch:
                db.bulk_save_objects(batch)
                db.commit()
                total_added += len(batch)
                print(f"  => Inserted {len(batch)} | sector total: {current + len(batch)}")
            else:
                print(f"  => No new books found for this sector")

        print(f"\nDone! Added {total_added} books total.")
        total = db.query(models.Book).count()
        print(f"Grand total in DB: {total}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
