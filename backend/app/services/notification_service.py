from typing import Optional
from sqlalchemy.orm import Session
from app.models.common import Notification

def create_notification(
    db: Session,
    user_id: str,
    title: str,
    message: str,
    notification_type: str = "SYSTEM",
    link_url: Optional[str] = None
) -> Notification:
    """
    Dispatches in-app notifications and queues alerts.
    """
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        link_url=link_url,
        is_read=False
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif
