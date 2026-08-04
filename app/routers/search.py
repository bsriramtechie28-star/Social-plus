from fastapi import APIRouter, Query, Depends
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..services import search as search_service
from .. import models
from sqlalchemy import or_

router = APIRouter(prefix="/search", tags=["Search"])


@router.get("/")
def unified_search(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
):
    """Search books, posts, and users using Meilisearch with SQL fallback."""
    results = search_service.multi_search(q, limit=10)

    # SQL fallback if Meilisearch returned nothing
    if not any(results.values()):
        books = db.query(models.Book).filter(
            or_(
                models.Book.title.ilike(f"%{q}%"),
                models.Book.author.ilike(f"%{q}%"),
            )
        ).limit(10).all()
        results["books"] = [
            {"id": b.id, "title": b.title, "author": b.author,
             "sector": b.sector, "cover_url": b.cover_url, "price_cents": b.price_cents}
            for b in books
        ]

    return results


@router.get("/books")
def search_books(
    q: str = Query(..., min_length=1),
    sector: Optional[str] = None,
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
):
    hits = search_service.search_books(q, sector=sector, limit=limit)
    if hits is not None:
        return hits

    # SQL fallback
    query = db.query(models.Book).filter(
        or_(
            models.Book.title.ilike(f"%{q}%"),
            models.Book.author.ilike(f"%{q}%"),
            models.Book.description.ilike(f"%{q}%"),
        )
    )
    if sector:
        query = query.filter(models.Book.sector == sector)
    return query.limit(limit).all()


@router.get("/posts")
def search_posts(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=20, le=100),
    db: Session = Depends(get_db),
):
    hits = search_service.search_posts(q, limit=limit)
    if hits is not None:
        return hits

    # SQL fallback
    return db.query(models.Post).filter(
        or_(
            models.Post.title.ilike(f"%{q}%"),
            models.Post.content.ilike(f"%{q}%"),
        )
    ).limit(limit).all()


@router.get("/web")
def search_web(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=10, le=50),
    domain: Optional[str] = None,
):
    """Search the platform's own crawled web-page index (BM25 via Meilisearch)."""
    return search_service.search_web_pages(q, limit=limit, domain=domain)


@router.get("/users")
def search_users(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=10, le=50),
    db: Session = Depends(get_db),
):
    hits = search_service.search_users(q, limit=limit)
    if hits is not None:
        return hits

    # SQL fallback
    return db.query(models.User).filter(
        or_(
            models.User.display_name.ilike(f"%{q}%"),
            models.User.email.ilike(f"%{q}%"),
        )
    ).limit(limit).all()
