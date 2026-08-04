from fastapi import status, HTTPException, Depends, APIRouter
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from .. import models, schemas, oauth2
from ..database import get_db

router = APIRouter(
    prefix="/books",
    tags=['Book Reviews']
)


@router.get("/my-purchases", response_model=List[schemas.BookOut])
def get_my_purchased_books(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    """Get all books the current user has purchased (paid orders)."""
    book_ids = (
        db.query(models.OrderItem.book_id)
        .join(models.Order, models.OrderItem.order_id == models.Order.id)
        .filter(models.Order.user_id == current_user.id, models.Order.status == "paid")
        .distinct()
        .all()
    )
    ids = [b[0] for b in book_ids]
    if not ids:
        return []
    books = db.query(models.Book).filter(models.Book.id.in_(ids)).all()
    return books


@router.get("/my-reviews", response_model=List[schemas.BookReviewOut])
def get_my_reviews(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    """Get all reviews by the current user."""
    reviews = (
        db.query(models.BookReview)
        .filter(models.BookReview.user_id == current_user.id)
        .order_by(models.BookReview.created_at.desc())
        .all()
    )
    return [
        schemas.BookReviewOut(
            id=r.id, user_id=r.user_id, book_id=r.book_id,
            rating=r.rating, comment=r.comment, created_at=r.created_at,
            username=current_user.display_name or current_user.email.split("@")[0],
        )
        for r in reviews
    ]


@router.get("/{book_id}/stats", response_model=schemas.BookStats)
def get_book_stats(book_id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    # Count purchases (paid orders containing this book)
    purchase_count = (
        db.query(func.coalesce(func.sum(models.OrderItem.quantity), 0))
        .join(models.Order, models.OrderItem.order_id == models.Order.id)
        .filter(models.OrderItem.book_id == book_id, models.Order.status == "paid")
        .scalar()
    ) or 0

    # Review stats
    reviews = (
        db.query(models.BookReview)
        .filter(models.BookReview.book_id == book_id)
        .order_by(models.BookReview.created_at.desc())
        .all()
    )

    avg_rating = None
    if reviews:
        avg_rating = round(sum(r.rating for r in reviews) / len(reviews), 1)

    review_outs = []
    for r in reviews:
        user = db.query(models.User).filter(models.User.id == r.user_id).first()
        review_outs.append(schemas.BookReviewOut(
            id=r.id,
            user_id=r.user_id,
            book_id=r.book_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            username=(user.display_name or user.email.split("@")[0]) if user else "Anonymous",
        ))

    return schemas.BookStats(
        book_id=book_id,
        purchase_count=int(purchase_count),
        avg_rating=avg_rating,
        review_count=len(reviews),
        reviews=review_outs,
    )


@router.post("/{book_id}/reviews", status_code=status.HTTP_201_CREATED, response_model=schemas.BookReviewOut)
def create_review(
    book_id: int,
    review: schemas.BookReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Book not found")

    if review.rating < 1 or review.rating > 5:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Rating must be between 1 and 5")

    # Check if user already reviewed
    existing = (
        db.query(models.BookReview)
        .filter(models.BookReview.user_id == current_user.id, models.BookReview.book_id == book_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You have already reviewed this book")

    new_review = models.BookReview(
        user_id=current_user.id,
        book_id=book_id,
        rating=review.rating,
        comment=review.comment,
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    return schemas.BookReviewOut(
        id=new_review.id,
        user_id=new_review.user_id,
        book_id=new_review.book_id,
        rating=new_review.rating,
        comment=new_review.comment,
        created_at=new_review.created_at,
        username=current_user.display_name or current_user.email.split("@")[0],
    )


@router.get("/{book_id}/reviews", response_model=List[schemas.BookReviewOut])
def get_reviews(book_id: int, db: Session = Depends(get_db)):
    reviews = (
        db.query(models.BookReview)
        .filter(models.BookReview.book_id == book_id)
        .order_by(models.BookReview.created_at.desc())
        .all()
    )
    result = []
    for r in reviews:
        user = db.query(models.User).filter(models.User.id == r.user_id).first()
        result.append(schemas.BookReviewOut(
            id=r.id,
            user_id=r.user_id,
            book_id=r.book_id,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            username=(user.display_name or user.email.split("@")[0]) if user else "Anonymous",
        ))
    return result
