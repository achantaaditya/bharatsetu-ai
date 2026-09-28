from typing import Optional, Dict, Any
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from app.schemas.auth import UserResponse

class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    audit_metadata: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    created_at: datetime
    user: Optional[UserResponse] = None
