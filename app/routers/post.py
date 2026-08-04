from fastapi import Response, status, HTTPException, Depends, APIRouter, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from sqlalchemy import func, or_
from .. import models, schemas, oauth2
from ..database import get_db
from ..services import search as search_service

router = APIRouter(
    prefix="/posts",
    tags=['Posts']
)


@router.get("/", response_model=List[schemas.PostOut])
def get_posts(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
    limit: int = Query(default=10, le=100),
    skip: int = Query(default=0, ge=0),
    search: Optional[str] = None,
    author_id: Optional[int] = None,
    category: Optional[str] = None,
    sort_by: Optional[str] = Query(default="created_at", regex="^(created_at|title)$"),
    order: Optional[str] = Query(default="desc", regex="^(asc|desc)$"),
):
    query = db.query(models.Post, func.count(models.Vote.post_id).label("votes")).join(
        models.Vote, models.Vote.post_id == models.Post.id, isouter=True
    ).group_by(models.Post.id)

    if search:
        query = query.filter(
            or_(
                models.Post.title.ilike(f"%{search}%"),
                models.Post.content.ilike(f"%{search}%"),
            )
        )

    if author_id:
        query = query.filter(models.Post.owner_id == author_id)

    if category:
        query = query.filter(
            models.Post.categories.any(models.Category.name == category)
        )

    sort_column = getattr(models.Post, sort_by, models.Post.created_at)
    if order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

    posts = query.limit(limit).offset(skip).all()
    return posts


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.Post)
def create_posts(post: schemas.PostCreate, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    post_data = post.dict(exclude={"category_ids"})
    new_post = models.Post(owner_id=current_user.id, **post_data)

    # Attach categories
    if post.category_ids:
        categories = db.query(models.Category).filter(
            models.Category.id.in_(post.category_ids)
        ).all()
        new_post.categories = categories

    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    search_service.index_post(new_post, owner_username=current_user.display_name or current_user.email)
    return new_post


@router.get("/{id}/public", response_model=schemas.PostOut)
def get_post_public(id: int, db: Session = Depends(get_db)):
    post = db.query(models.Post, func.count(models.Vote.post_id).label("votes")).join(
        models.Vote, models.Vote.post_id == models.Post.id, isouter=True
    ).group_by(models.Post.id).filter(models.Post.id == id, models.Post.published == True).first()

    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"post with id: {id} was not found")

    return post


@router.get("/{id}", response_model=schemas.PostOut)
def get_post(id: int, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    post = db.query(models.Post, func.count(models.Vote.post_id).label("votes")).join(
        models.Vote, models.Vote.post_id == models.Post.id, isouter=True
    ).group_by(models.Post.id).filter(models.Post.id == id).first()

    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"post with id: {id} was not found")

    return post


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(id: int, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    post_query = db.query(models.Post).filter(models.Post.id == id)
    post = post_query.first()

    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"post with id: {id} does not exist")

    if post.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Not authorized to perform requested action")

    post_query.delete(synchronize_session=False)
    db.commit()
    search_service.delete_post(id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/{id}", response_model=schemas.Post)
def update_post(id: int, updated_post: schemas.PostCreate, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    post_query = db.query(models.Post).filter(models.Post.id == id)
    post = post_query.first()

    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"post with id: {id} does not exist")

    if post.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Not authorized to perform requested action")

    update_data = updated_post.dict(exclude={"category_ids"})
    post_query.update(update_data, synchronize_session=False)

    # Update categories if provided
    if updated_post.category_ids is not None:
        categories = db.query(models.Category).filter(
            models.Category.id.in_(updated_post.category_ids)
        ).all()
        post.categories = categories

    db.commit()
    updated = post_query.first()
    search_service.index_post(updated, owner_username=current_user.display_name or current_user.email)
    return updated


@router.post("/{id}/media", status_code=status.HTTP_201_CREATED, response_model=schemas.PostMediaOut)
def add_post_media(
    id: int,
    media_type: str = Query(..., regex="^(image|video|document)$"),
    url: str = Query(...),
    name: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    post = db.query(models.Post).filter(models.Post.id == id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"post with id: {id} does not exist")
    if post.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    max_pos = db.query(func.max(models.PostMedia.position)).filter(
        models.PostMedia.post_id == id
    ).scalar() or -1
    media = models.PostMedia(post_id=id, media_type=media_type, url=url, name=name, position=max_pos + 1)
    db.add(media)
    db.commit()
    db.refresh(media)
    return media


@router.delete("/{id}/media/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post_media(
    id: int,
    media_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    post = db.query(models.Post).filter(models.Post.id == id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"post with id: {id} does not exist")
    if post.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    media = db.query(models.PostMedia).filter(models.PostMedia.id == media_id, models.PostMedia.post_id == id).first()
    if not media:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found")

    db.delete(media)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/{id}/media", response_model=schemas.Post)
def remove_post_media(
    id: int,
    media_delete: schemas.PostMediaDelete,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    post = db.query(models.Post).filter(models.Post.id == id).first()

    if post is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"post with id: {id} does not exist",
        )

    if post.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to perform requested action",
        )

    setattr(post, media_delete.media_field, None)
    db.commit()
    db.refresh(post)
    return post


@router.put("/{id}/media/reorder", status_code=status.HTTP_200_OK)
def reorder_post_media(
    id: int,
    reorder: schemas.MediaReorder,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    post = db.query(models.Post).filter(models.Post.id == id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"post with id: {id} does not exist")
    if post.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    for position, media_id in enumerate(reorder.media_ids):
        db.query(models.PostMedia).filter(
            models.PostMedia.id == media_id,
            models.PostMedia.post_id == id
        ).update({"position": position})
    db.commit()
    return {"status": "ok"}
