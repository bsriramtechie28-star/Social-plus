from typing import List
from fastapi import status, HTTPException, Depends, APIRouter
from sqlalchemy.orm import Session
from .. import models, schemas, oauth2
from ..database import get_db

router = APIRouter(
    prefix="/feedback",
    tags=['Feedback']
)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.FeedbackOut)
def create_feedback(feedback: schemas.FeedbackCreate, db: Session = Depends(get_db),
                    current_user: models.User = Depends(oauth2.get_current_user)):
    new_feedback = models.Feedback(user_id=current_user.id, **feedback.dict())
    db.add(new_feedback)
    db.commit()
    db.refresh(new_feedback)
    return new_feedback


@router.get("/", response_model=List[schemas.FeedbackOut])
def get_feedback(db: Session = Depends(get_db),
                 current_user: models.User = Depends(oauth2.get_current_user)):
    feedback_list = db.query(models.Feedback).order_by(
        models.Feedback.created_at.desc()).all()
    return feedback_list
