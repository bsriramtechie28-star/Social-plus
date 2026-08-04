"""
FastAPI search + autocomplete server backed by marketplace.db (SQLite).

Run:
    uvicorn search_autocomplete:app --reload

Endpoints:
    GET /autocomplete?q=python&limit=7
    GET /search?q=data+science&category=Information+Technology&limit=20
    GET /categories
"""

import sqlite3
from contextlib import contextmanager
from typing import Optional

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

DB_PATH = "marketplace.db"

app = FastAPI(title="Book Autocomplete API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


@app.get("/autocomplete")
def autocomplete(
    q: str = Query(min_length=1, description="Search prefix"),
    limit: int = Query(default=7, le=20),
    category: Optional[str] = None,
):
    """
    Returns up to `limit` book suggestions whose title starts with or contains `q`.
    Results are sorted: titles starting with `q` first, then contains matches.
    """
    pattern = f"%{q}%"
    starts  = f"{q}%"

    with get_db() as conn:
        if category:
            rows = conn.execute(
                """
                SELECT id, title, brand, price, image_url, category,
                       CASE WHEN title LIKE ? THEN 0 ELSE 1 END AS rank
                FROM products
                WHERE title LIKE ? AND category = ?
                ORDER BY rank, title
                LIMIT ?
                """,
                (starts, pattern, category, limit),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, title, brand, price, image_url, category,
                       CASE WHEN title LIKE ? THEN 0 ELSE 1 END AS rank
                FROM products
                WHERE title LIKE ?
                ORDER BY rank, title
                LIMIT ?
                """,
                (starts, pattern, limit),
            ).fetchall()

    return [dict(r) for r in rows]


@app.get("/search")
def search(
    q: str = Query(default="", description="Search query"),
    category: Optional[str] = None,
    limit: int = Query(default=20, le=100),
    offset: int = Query(default=0, ge=0),
):
    """Full-text search across title and brand."""
    pattern = f"%{q}%" if q else "%"

    with get_db() as conn:
        if category:
            rows = conn.execute(
                """
                SELECT id, title, brand, price, image_url, category
                FROM products
                WHERE (title LIKE ? OR brand LIKE ?) AND category = ?
                ORDER BY title
                LIMIT ? OFFSET ?
                """,
                (pattern, pattern, category, limit, offset),
            ).fetchall()
        else:
            rows = conn.execute(
                """
                SELECT id, title, brand, price, image_url, category
                FROM products
                WHERE title LIKE ? OR brand LIKE ?
                ORDER BY title
                LIMIT ? OFFSET ?
                """,
                (pattern, pattern, limit, offset),
            ).fetchall()

    return [dict(r) for r in rows]


@app.get("/categories")
def categories():
    """List all sectors with book counts."""
    with get_db() as conn:
        rows = conn.execute(
            "SELECT category, COUNT(*) as count FROM products GROUP BY category ORDER BY category"
        ).fetchall()
    return [dict(r) for r in rows]


@app.get("/")
def root():
    return {
        "endpoints": {
            "/autocomplete?q=": "Live suggestions (prefix + contains)",
            "/search?q=":       "Full search with optional category filter",
            "/categories":      "All sectors with book counts",
        }
    }
