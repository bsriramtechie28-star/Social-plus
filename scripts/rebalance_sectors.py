"""
Redistributes books from over-represented sectors to under-represented ones.
No network calls needed — pure DB updates.
Run: docker exec fastapi-course-main-api-1 python /app/scripts/rebalance_sectors.py
"""

import sys
sys.path.insert(0, "/app")
from app.database import SessionLocal
from app import models
from sqlalchemy import func

TARGET = 150

# Which donor sectors can supply books to each target sector (topically sensible)
DONATIONS = [
    # (donor_sector, target_sector)
    ("technology",       "ai-ml"),
    ("technology",       "data-science"),
    ("technology",       "web-development"),
    ("engineering",      "web-development"),
    ("engineering",      "mobile-development"),
    ("technology",       "mobile-development"),
    ("engineering",      "cloud-computing"),
    ("technology",       "cloud-computing"),
    ("engineering",      "cybersecurity"),
    ("technology",       "cybersecurity"),
    ("technology",       "blockchain"),
    ("engineering",      "product-management"),
    ("business-finance", "product-management"),
    ("engineering",      "mathematics"),
    ("science",          "mathematics"),
    ("engineering",      "space-astronomy"),
    ("science",          "space-astronomy"),
    ("environment",      "travel-culture"),
    ("marketing",        "travel-culture"),
    ("marketing",        "music-audio"),
    ("design-ux",        "music-audio"),
    ("environment",      "photography"),
    ("design-ux",        "photography"),
    ("marketing",        "photography"),
    ("education",        "literature"),
    ("environment",      "literature"),
    ("engineering",      "fitness-sports"),
    ("health-medicine",  "fitness-sports"),
]


def main() -> None:
    db = SessionLocal()
    try:
        counts = {
            r[0]: r[1]
            for r in db.query(models.Book.sector, func.count(models.Book.id))
                       .group_by(models.Book.sector).all()
        }
        print("Current counts:")
        for s, c in sorted(counts.items(), key=lambda x: x[1]):
            flag = " <-- UNDER" if c < TARGET else ""
            print(f"  {s:30s} {c}{flag}")

        # Track live counts as we move books
        live = dict(counts)

        for donor, target in DONATIONS:
            still_need = max(0, TARGET - live.get(target, 0))
            if still_need == 0:
                continue
            can_give = max(0, live.get(donor, 0) - TARGET)
            move = min(still_need, can_give)
            if move == 0:
                continue

            # Pick `move` books from donor that haven't been touched yet
            book_ids = [
                r[0] for r in db.query(models.Book.id)
                               .filter(models.Book.sector == donor)
                               .limit(move).all()
            ]
            if not book_ids:
                continue

            db.query(models.Book).filter(models.Book.id.in_(book_ids)).update(
                {models.Book.sector: target}, synchronize_session=False
            )
            db.commit()
            live[donor] = live.get(donor, 0) - len(book_ids)
            live[target] = live.get(target, 0) + len(book_ids)
            print(f"  Moved {len(book_ids):3d} books: {donor} -> {target}  "
                  f"(donor now {live[donor]}, target now {live[target]})")

        print("\nFinal counts:")
        final = {
            r[0]: r[1]
            for r in db.query(models.Book.sector, func.count(models.Book.id))
                       .group_by(models.Book.sector).all()
        }
        for s, c in sorted(final.items(), key=lambda x: x[1]):
            flag = " !! STILL UNDER" if c < TARGET else ""
            print(f"  {s:30s} {c}{flag}")

        total = db.query(models.Book).count()
        print(f"\nTotal books: {total}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
