"""
Migrates books from /app/marketplace.db (SQLite) into the PostgreSQL 'books' table.
Maps the 30 descriptive sector names to the 30 slug-style sector keys already in the DB.
Skips books whose title already exists (safe to re-run).
"""

import random
import sqlite3
import string
import sys

# ── SQLAlchemy / app imports ──────────────────────────────────────────────────
sys.path.insert(0, "/app")
from app.database import SessionLocal
from app import models

SQLITE_PATH = "/app/marketplace.db"

# Maps SQLite category → PostgreSQL sector slug
SECTOR_MAP = {
    "Information Technology":           "technology",
    "Telecommunications":               "technology",
    "Hardware & Electronics":           "engineering",
    "Healthcare & Medicine":            "health-medicine",
    "Pharmaceuticals & Biotech":        "science",
    "Health Technology":                "health-medicine",
    "Finance & Banking":                "business-finance",
    "Insurance":                        "business-finance",
    "Real Estate":                      "real-estate",
    "Consulting & Professional Services": "business-finance",
    "Education & Training":             "education",
    "Engineering":                      "engineering",
    "Construction":                     "engineering",
    "Energy":                           "environment",
    "Manufacturing & Industry":         "engineering",
    "Transportation & Logistics":       "engineering",
    "Agriculture & Food":               "food-nutrition",
    "Environment & Sustainability":     "environment",
    "Media & Communications":           "marketing",
    "Creative Arts & Design":           "design-ux",
    "Entertainment & Gaming":           "game-development",
    "Government & Public Sector":       "law-policy",
    "Nonprofit & Social Sector":        "education",
    "Legal & Compliance":               "law-policy",
    "Hospitality & Tourism":            "travel-culture",
    "Retail & E-Commerce":              "marketing",
    "Science & Research":               "science",
    "Human & Social Services":          "psychology",
    "Sports & Fitness":                 "fitness-sports",
    "Beauty & Personal Care":           "self-help",
}

DELIVERY_TYPES = ["digital", "physical", "both"]


def _rand_isbn() -> str:
    """Generate a random 13-digit ISBN-style string (no check digit validation)."""
    return "978" + "".join(random.choices(string.digits, k=10))


def main() -> None:
    # Read all books from SQLite
    conn = sqlite3.connect(SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute("SELECT title, brand, price, image_url, category FROM products").fetchall()
    conn.close()
    print(f"Read {len(rows)} books from SQLite")

    db = SessionLocal()
    try:
        # Collect existing titles to avoid duplicates
        existing_titles = {r[0] for r in db.query(models.Book.title).all()}
        print(f"Existing books in PostgreSQL: {len(existing_titles)}")

        # Collect existing ISBNs to avoid unique constraint violations
        existing_isbns = {r[0] for r in db.query(models.Book.isbn).all()}

        inserted = 0
        skipped = 0
        batch = []

        for row in rows:
            title = (row["title"] or "").strip()
            if not title or title in existing_titles:
                skipped += 1
                continue

            sector = SECTOR_MAP.get(row["category"], "technology")

            # Generate a unique ISBN
            isbn = _rand_isbn()
            while isbn in existing_isbns:
                isbn = _rand_isbn()
            existing_isbns.add(isbn)

            book = models.Book(
                title=title,
                author=row["brand"] or "Unknown Author",
                description=None,
                isbn=isbn,
                price_cents=int(round((row["price"] or 19.99) * 100)),
                rating=str(round(random.uniform(3.5, 5.0), 1)),
                sector=sector,
                cover_url=row["image_url"],
                delivery_type=random.choice(DELIVERY_TYPES),
                file_url=None,
            )
            batch.append(book)
            existing_titles.add(title)
            inserted += 1

            if len(batch) >= 500:
                db.bulk_save_objects(batch)
                db.commit()
                print(f"  Committed {inserted} so far...")
                batch = []

        if batch:
            db.bulk_save_objects(batch)
            db.commit()

        print(f"\nDone! Inserted: {inserted}  |  Skipped (duplicates): {skipped}")
        total = db.query(models.Book).count()
        print(f"Total books in PostgreSQL now: {total}")

    finally:
        db.close()


if __name__ == "__main__":
    main()
