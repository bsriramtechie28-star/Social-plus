"""
Fetches 200 books per sector (30 sectors = 6,000 books) from the Open Library API
(completely free, no API key required) and saves them into marketplace.db (SQLite).
"""

import random
import sqlite3
import time

import requests

SECTORS = [
    "Information Technology",
    "Telecommunications",
    "Hardware & Electronics",
    "Healthcare & Medicine",
    "Pharmaceuticals & Biotech",
    "Health Technology",
    "Finance & Banking",
    "Insurance",
    "Real Estate",
    "Consulting & Professional Services",
    "Education & Training",
    "Engineering",
    "Construction",
    "Energy",
    "Manufacturing & Industry",
    "Transportation & Logistics",
    "Agriculture & Food",
    "Environment & Sustainability",
    "Media & Communications",
    "Creative Arts & Design",
    "Entertainment & Gaming",
    "Government & Public Sector",
    "Nonprofit & Social Sector",
    "Legal & Compliance",
    "Hospitality & Tourism",
    "Retail & E-Commerce",
    "Science & Research",
    "Human & Social Services",
    "Sports & Fitness",
    "Beauty & Personal Care",
]

# Open Library search keywords per sector for better results
SECTOR_KEYWORDS = {
    "Information Technology":          "computer programming software",
    "Telecommunications":              "telecommunications networks wireless",
    "Hardware & Electronics":          "electronics circuits hardware",
    "Healthcare & Medicine":           "medicine health clinical",
    "Pharmaceuticals & Biotech":       "pharmacology biotechnology drugs",
    "Health Technology":               "medical technology digital health",
    "Finance & Banking":               "finance banking investment",
    "Insurance":                       "insurance risk management",
    "Real Estate":                     "real estate property investment",
    "Consulting & Professional Services": "business consulting management",
    "Education & Training":            "education teaching learning",
    "Engineering":                     "engineering mechanical civil",
    "Construction":                    "construction architecture building",
    "Energy":                          "energy renewable power",
    "Manufacturing & Industry":        "manufacturing industrial production",
    "Transportation & Logistics":      "logistics supply chain transportation",
    "Agriculture & Food":              "agriculture food farming",
    "Environment & Sustainability":    "environment ecology sustainability",
    "Media & Communications":          "media journalism communication",
    "Creative Arts & Design":          "design art creative",
    "Entertainment & Gaming":          "entertainment gaming video games",
    "Government & Public Sector":      "government policy public administration",
    "Nonprofit & Social Sector":       "nonprofit social work community",
    "Legal & Compliance":              "law legal compliance",
    "Hospitality & Tourism":           "hospitality tourism travel hotel",
    "Retail & E-Commerce":             "retail ecommerce marketing",
    "Science & Research":              "science research physics chemistry",
    "Human & Social Services":         "social services psychology counseling",
    "Sports & Fitness":                "sports fitness exercise health",
    "Beauty & Personal Care":          "beauty cosmetics personal care",
}

BOOKS_PER_SECTOR  = 200
PAGE_SIZE         = 100   # Open Library supports up to 100 per page
OPEN_LIBRARY_URL  = "https://openlibrary.org/search.json"
COVER_URL         = "https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"
DB_PATH           = "marketplace.db"
SLEEP_BETWEEN     = 0.5


def setup_db(conn: sqlite3.Connection) -> None:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            title     TEXT    NOT NULL,
            brand     TEXT,
            price     REAL    NOT NULL,
            image_url TEXT,
            category  TEXT    NOT NULL
        )
    """)
    conn.execute("CREATE INDEX IF NOT EXISTS idx_category ON products(category)")
    conn.execute("CREATE INDEX IF NOT EXISTS idx_title    ON products(title)")
    conn.commit()


def fetch_books_for_sector(sector: str) -> list[dict]:
    keyword = SECTOR_KEYWORDS.get(sector, sector)
    books: list[dict] = []
    seen_titles: set[str] = set()
    page = 1

    while len(books) < BOOKS_PER_SECTOR:
        params = {
            "q":      keyword,
            "fields": "title,author_name,cover_i,first_publish_year",
            "limit":  PAGE_SIZE,
            "page":   page,
        }
        try:
            resp = requests.get(OPEN_LIBRARY_URL, params=params, timeout=20)
            resp.raise_for_status()
            data = resp.json()
        except Exception as e:
            print(f"    [!] Error page {page}: {e}")
            break

        docs = data.get("docs", [])
        if not docs:
            break

        for doc in docs:
            title = (doc.get("title") or "").strip()
            if not title or title in seen_titles:
                continue

            authors   = doc.get("author_name") or []
            brand     = authors[0] if authors else "Unknown Author"
            cover_id  = doc.get("cover_i")
            image_url = COVER_URL.format(cover_id=cover_id) if cover_id else None
            price     = round(random.uniform(15.99, 89.99), 2)

            books.append({
                "title":     title,
                "brand":     brand,
                "price":     price,
                "image_url": image_url,
                "category":  sector,
            })
            seen_titles.add(title)

            if len(books) >= BOOKS_PER_SECTOR:
                break

        print(f"    page {page}: got {len(docs)} results  |  collected: {len(books)}")

        if len(books) >= BOOKS_PER_SECTOR or len(docs) < PAGE_SIZE:
            break

        page += 1
        time.sleep(SLEEP_BETWEEN)

    return books[:BOOKS_PER_SECTOR]


def insert_books(conn: sqlite3.Connection, books: list[dict]) -> None:
    conn.executemany(
        "INSERT INTO products (title, brand, price, image_url, category) VALUES (?, ?, ?, ?, ?)",
        [(b["title"], b["brand"], b["price"], b["image_url"], b["category"]) for b in books],
    )
    conn.commit()


def main() -> None:
    conn = sqlite3.connect(DB_PATH)
    setup_db(conn)
    total = 0

    for i, sector in enumerate(SECTORS, 1):
        print(f"\n[{i}/{len(SECTORS)}] {sector}")
        books = fetch_books_for_sector(sector)
        insert_books(conn, books)
        total += len(books)
        print(f"  => Inserted {len(books)}  |  Total: {total}")

    conn.close()
    print(f"\nDone! {total} books saved to {DB_PATH}")


if __name__ == "__main__":
    main()
