from fastapi import status, Depends, APIRouter
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, oauth2
from ..database import get_db

router = APIRouter(
    prefix="/platform-suggestions",
    tags=['Platform Suggestions']
)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.PlatformSuggestionOut)
def create_suggestion(
    suggestion: schemas.PlatformSuggestionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(oauth2.get_current_user),
):
    new_suggestion = models.PlatformSuggestion(
        user_id=current_user.id,
        category=suggestion.category,
        message=suggestion.message,
    )
    db.add(new_suggestion)
    db.commit()
    db.refresh(new_suggestion)
    return schemas.PlatformSuggestionOut(
        id=new_suggestion.id,
        user_id=new_suggestion.user_id,
        category=new_suggestion.category,
        message=new_suggestion.message,
        created_at=new_suggestion.created_at,
        username=current_user.display_name or current_user.email.split("@")[0],
    )


@router.get("/", response_model=List[schemas.PlatformSuggestionOut])
def get_suggestions(db: Session = Depends(get_db)):
    suggestions = (
        db.query(models.PlatformSuggestion)
        .order_by(models.PlatformSuggestion.created_at.desc())
        .limit(50)
        .all()
    )
    result = []
    for s in suggestions:
        user = db.query(models.User).filter(models.User.id == s.user_id).first()
        result.append(schemas.PlatformSuggestionOut(
            id=s.id,
            user_id=s.user_id,
            category=s.category,
            message=s.message,
            created_at=s.created_at,
            username=(user.display_name or user.email.split("@")[0]) if user else "Anonymous",
        ))
    return result
