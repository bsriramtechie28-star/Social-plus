from sqlalchemy.orm import Session
from . import models


def create_notification(db: Session, user_id: int, type: str, message: str, reference_id: int = None):
    notification = models.Notification(
        user_id=user_id,
        type=type,
        message=message,
        reference_id=reference_id,
    )
    db.add(notification)
    db.commit()
    return notification
