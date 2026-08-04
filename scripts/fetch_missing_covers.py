"""
Fetches real book cover thumbnails from Google Books API for books that
have no cover_url, then updates PostgreSQL.
Google Books free tier works fine from Docker (no SSL issues unlike Open Library).
Run: docker exec fastapi-course-main-api-1 python /app/scripts/fetch_missing_covers.py
"""

import sys
import time

import requests

sys.path.insert(0, "/app")
from app.database import SessionLocal
from app import models

GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes"
BATCH_COMMIT = 50
SLEEP = 0.15  # stay well within Google's free rate limit


def fetch_thumbnail(title: str, author: str) -> str | None:
    q = f"intitle:{title} inauthor:{author}"
    try:
        resp = requests.get(
            GOOGLE_BOOKS_URL,
            params={"q": q, "maxResults": 1, "fields": "items/volumeInfo/imageLinks"},
            timeout=10,
        )
        if not resp.ok:
            return None
        items = resp.json().get("items") or []
        if not items:
            # retry with title-only
            resp2 = requests.get(
                GOOGLE_BOOKS_URL,
                params={"q": f"intitle:{title}", "maxResults": 1, "fields": "items/volumeInfo/imageLinks"},
                timeout=10,
            )
            if not resp2.ok:
                return None
            items = resp2.json().get("items") or []
        if not items:
            return None
        links = items[0].get("volumeInfo", {}).get("imageLinks", {})
        # prefer larger sizes
        return links.get("thumbnail") or links.get("smallThumbnail")
    except Exception:
        return None


def main() -> None:
    db = SessionLocal()
    try:
        books = (
            db.query(models.Book)
            .filter(models.Book.cover_url == None)
            .order_by(models.Book.id)
            .all()
        )
        total = len(books)
        print(f"Books missing covers: {total}")

        updated = 0
        not_found = 0

        for i, book in enumerate(books, 1):
            url = fetch_thumbnail(book.title, book.author)
            if url:
                # Google Books returns http:// — upgrade to https
                book.cover_url = url.replace("http://", "https://", 1)
                updated += 1
            else:
                not_found += 1

            if i % BATCH_COMMIT == 0:
                db.commit()
                pct = i / total * 100
                print(f"  [{i}/{total}  {pct:.0f}%]  found: {updated}  not_found: {not_found}")

            time.sleep(SLEEP)

        db.commit()
        print(f"\nDone!  Updated: {updated}  |  No cover found: {not_found}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
