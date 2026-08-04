from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, exists
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db
from ..logging_config import logger

# Products with a video media row sort first (0), others second (1)
_has_video = case(
    (
        exists().where(
            (models.ProductMedia.product_id == models.Product.id)
            & (models.ProductMedia.media_type == "video")
        ),
        0,
    ),
    else_=1,
)

router = APIRouter(
    prefix="/products",
    tags=["Products"],
)


@router.get("/", response_model=List[schemas.ProductOut])
def get_products(
    db: Session = Depends(get_db),
    limit: int = Query(default=80, le=600),
    skip: int = Query(default=0, ge=0),
    category: Optional[str] = None,
    brand: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    min_price_cents: Optional[int] = Query(default=None, ge=0),
    max_price_cents: Optional[int] = Query(default=None, ge=0),
):
    if search:
        try:
            from ..services import hybrid_search as hs

            semantic_ids = hs.semantic_search(
                query=search,
                # over-fetch so post-filters (featured) don't starve the page
                limit=limit + skip + 40,
                category=category,
                brand=brand,
                min_price_cents=min_price_cents,
                max_price_cents=max_price_cents,
            )

            if semantic_ids:
                products_by_id = {
                    p.id: p
                    for p in db.query(models.Product)
                    .options(selectinload(models.Product.media))
                    .filter(models.Product.id.in_(semantic_ids))
                    .all()
                }
                # preserve semantic ranking order
                ordered = [products_by_id[sid] for sid in semantic_ids if sid in products_by_id]
                if featured is not None:
                    ordered = [p for p in ordered if p.featured == featured]
                return ordered[skip : skip + limit]
        except Exception as e:
            logger.warning(f"Hybrid search unavailable, falling back to SQL: {e}")

        # SQL ilike fallback
        like = f"%{search}%"
        db_query = (
            db.query(models.Product)
            .options(selectinload(models.Product.media))
            .filter(
                models.Product.title.ilike(like)
                | models.Product.brand.ilike(like)
                | models.Product.description.ilike(like)
            )
        )
        if category:
            db_query = db_query.filter(models.Product.category == category)
        if brand:
            db_query = db_query.filter(models.Product.brand == brand)
        if featured is not None:
            db_query = db_query.filter(models.Product.featured == featured)
        if min_price_cents is not None:
            db_query = db_query.filter(models.Product.price_cents >= min_price_cents)
        if max_price_cents is not None:
            db_query = db_query.filter(models.Product.price_cents <= max_price_cents)
        return (
            db_query.order_by(_has_video, models.Product.featured.desc(), models.Product.title.asc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    # No search term — standard filtered listing
    db_query = db.query(models.Product).options(selectinload(models.Product.media))
    if category:
        db_query = db_query.filter(models.Product.category == category)
    if brand:
        db_query = db_query.filter(models.Product.brand == brand)
    if featured is not None:
        db_query = db_query.filter(models.Product.featured == featured)
    if min_price_cents is not None:
        db_query = db_query.filter(models.Product.price_cents >= min_price_cents)
    if max_price_cents is not None:
        db_query = db_query.filter(models.Product.price_cents <= max_price_cents)

    return (
        db_query.order_by(models.Product.featured.desc(), models.Product.title.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/autocomplete", response_model=List[dict])
def autocomplete_products(
    q: str = Query(default="", min_length=1),
    category: Optional[str] = None,
    limit: int = Query(default=7, le=10),
):
    from ..services.search import autocomplete_products as meili_ac
    return meili_ac(q, limit=limit, category=category if category and category != "all" else None)


@router.get("/{id}", response_model=schemas.ProductOut)
def get_product(id: int, db: Session = Depends(get_db)):
    product = (
        db.query(models.Product)
        .options(selectinload(models.Product.media))
        .filter(models.Product.id == id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product
