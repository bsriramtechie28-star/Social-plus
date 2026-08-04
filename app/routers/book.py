from fastapi import status, HTTPException, Depends, APIRouter, Query, Body
from sqlalchemy.orm import Session
from typing import List, Optional, Dict

from .. import models, schemas
from ..database import get_db
from ..services import search as search_service

router = APIRouter(
    prefix="/books",
    tags=['Books']
)


@router.get("/", response_model=List[schemas.BookOut])
def get_books(
    db: Session = Depends(get_db),
    limit: int = Query(default=80, le=6000),
    skip: int = Query(default=0, ge=0),
    sector: Optional[str] = None,
    search: Optional[str] = None,
):
    query = db.query(models.Book)

    if sector:
        query = query.filter(models.Book.sector == sector)

    if search:
        meili_hits = search_service.search_books(search, sector=sector, limit=limit)
        if meili_hits is not None:
            return meili_hits
        query = query.filter(
            models.Book.title.ilike(f"%{search}%") |
            models.Book.author.ilike(f"%{search}%")
        )

    books = query.order_by(models.Book.title).offset(skip).limit(limit).all()
    return books


@router.get("/no-cover", response_model=List[schemas.BookOut])
def get_books_without_cover(
    db: Session = Depends(get_db),
    limit: int = Query(default=2000, le=6000),
):
    return db.query(models.Book).filter(models.Book.cover_url == None).limit(limit).all()


@router.patch("/bulk-covers")
def bulk_update_covers(
    updates: List[Dict[str, str]] = Body(...),  # [{id: "1", cover_url: "..."}]
    db: Session = Depends(get_db),
):
    updated = 0
    for item in updates:
        n = db.query(models.Book).filter(models.Book.id == int(item["id"])).update(
            {"cover_url": item["cover_url"]}, synchronize_session=False
        )
        updated += n
    db.commit()
    return {"updated": updated}


@router.get("/{id}", response_model=schemas.BookOut)
def get_book(id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")
    return book
