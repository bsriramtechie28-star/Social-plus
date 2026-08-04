from typing import List
from fastapi import Response, status, HTTPException, Depends, APIRouter, Query
from sqlalchemy.orm import Session
from .. import models, schemas, utils, oauth2
from ..database import get_db
from ..services import search as search_service

router = APIRouter(
    prefix="/users",
    tags=['Users']
)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.UserOut)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    hashed_password = utils.hash(user.password)
    user.password = hashed_password

    new_user = models.User(**user.dict())
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    search_service.index_user(new_user)
    return new_user


@router.get('/me', response_model=schemas.UserOut)
def get_current_user_profile(current_user: models.User = Depends(oauth2.get_current_user)):
    return current_user


@router.put('/me', response_model=schemas.UserOut)
def update_profile(profile: schemas.UserProfileUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user)):
    update_data = profile.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(current_user, key, value)

    db.commit()
    db.refresh(current_user)
    search_service.index_user(current_user)
    return current_user


@router.get('/', response_model=List[schemas.UserOut])
def get_users(db: Session = Depends(get_db), current_user: models.User = Depends(oauth2.get_current_user),
              limit: int = Query(default=50, le=100), skip: int = Query(default=0)):
    users = db.query(models.User).order_by(models.User.created_at.desc()).limit(limit).offset(skip).all()
    return users


@router.get('/{id}', response_model=schemas.UserOut)
def get_user(id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,
                            detail=f"User with id: {id} does not exist")
    return user
