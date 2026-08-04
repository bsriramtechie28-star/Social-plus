from fastapi import status, HTTPException, Depends, APIRouter
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, oauth2
from ..database import get_db
from ..notifications_service import create_notification

router = APIRouter(
    prefix="/posts/{post_id}/comments",
    tags=['Comments']
)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.CommentOut)
def create_comment(post_id: int, comment: schemas.CommentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Post with id: {post_id} does not exist")

    if comment.parent_id:
        parent = db.query(models.Comment).filter(
            models.Comment.id == comment.parent_id,
            models.Comment.post_id == post_id,
        ).first()
        if not parent:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                                detail="Parent comment not found")

    new_comment = models.Comment(
        content=comment.content,
        post_id=post_id,
        user_id=current_user.id,
        parent_id=comment.parent_id,
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    # Notify post owner (if not commenting on own post)
    if post.owner_id != current_user.id:
        display = current_user.display_name or current_user.email
        create_notification(
            db, post.owner_id, "comment",
            f"{display} commented on your post '{post.title}'",
            reference_id=post_id,
        )

    # Notify parent comment author (if replying)
    if comment.parent_id and parent.user_id != current_user.id:
        display = current_user.display_name or current_user.email
        create_notification(
            db, parent.user_id, "reply",
            f"{display} replied to your comment",
            reference_id=post_id,
        )

    return new_comment


@router.get("/", response_model=List[schemas.CommentOut])
def get_comments(post_id: int, db: Session = Depends(get_db), limit: int = 50, skip: int = 0):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"Post with id: {post_id} does not exist")

    comments = db.query(models.Comment).filter(
        models.Comment.post_id == post_id,
        models.Comment.parent_id == None,
    ).order_by(models.Comment.created_at.desc()).limit(limit).offset(skip).all()

    return comments


@router.put("/{comment_id}", response_model=schemas.CommentOut)
def update_comment(post_id: int, comment_id: int, updated: schemas.CommentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    comment = db.query(models.Comment).filter(
        models.Comment.id == comment_id,
        models.Comment.post_id == post_id,
    ).first()

    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Comment not found")

    if comment.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Not authorized to update this comment")

    comment.content = updated.content
    db.commit()
    db.refresh(comment)
    return comment


@router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(post_id: int, comment_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    comment = db.query(models.Comment).filter(
        models.Comment.id == comment_id,
        models.Comment.post_id == post_id,
    ).first()

    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail="Comment not found")

    if comment.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Not authorized to delete this comment")

    db.delete(comment)
    db.commit()
