from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.models.common import AuditLog
from app.schemas.audit import AuditLogResponse
from app.routers.auth import format_user_response

router = APIRouter(prefix="/audit", tags=["Audit & Security"])

@router.get("/logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    action: Optional[str] = None,
    entity_type: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    q = db.query(AuditLog)
    if action:
        q = q.filter(AuditLog.action == action.upper())
    if entity_type:
        q = q.filter(AuditLog.entity_type == entity_type)

    logs = q.order_by(AuditLog.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for log in logs:
        u_dict = format_user_response(log.user) if log.user else None
        result.append({
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "audit_metadata": log.audit_metadata,
            "ip_address": log.ip_address,
            "created_at": log.created_at,
            "user": u_dict
        })
    return result
