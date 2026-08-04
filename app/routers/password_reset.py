from fastapi import APIRouter, Depends, status, HTTPException, Request
from sqlalchemy.orm import Session
from jose import JWTError, jwt
from slowapi import Limiter
from slowapi.util import get_remote_address

from .. import database, schemas, models, utils, oauth2
from ..email import send_reset_email
from ..config import settings

router = APIRouter(prefix="/password", tags=['Password Reset'])

limiter = Limiter(key_func=get_remote_address)


@router.post('/forgot', status_code=status.HTTP_200_OK)
@limiter.limit("3/minute")
def forgot_password(request: Request, email_data: schemas.PasswordResetRequest, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(
        models.User.email == email_data.email).first()

    # Always return success to avoid revealing if email exists
    if user:
        token = oauth2.create_access_token(data={"user_id": user.id, "type": "password_reset"})
        send_reset_email(user.email, token)

    return {"message": "If the email exists, a reset link has been sent"}


@router.post('/reset', status_code=status.HTTP_200_OK)
@limiter.limit("5/minute")
def reset_password(request: Request, reset_data: schemas.PasswordResetConfirm, db: Session = Depends(database.get_db)):
    try:
        payload = jwt.decode(
            reset_data.token, settings.secret_key, algorithms=[settings.algorithm]
        )
        user_id = payload.get("user_id")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid reset token",
            )
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token",
        )

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    user.password = utils.hash(reset_data.new_password)
    db.commit()

    return {"message": "Password has been reset successfully"}
