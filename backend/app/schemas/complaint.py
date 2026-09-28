from typing import Optional, List, Any
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from app.schemas.auth import UserResponse
from app.schemas.service import DepartmentResponse

class ComplaintCategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    slug: str
    description: Optional[str] = None
    default_department_id: Optional[str] = None
    default_sla_hours: int = 72

class ComplaintCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    description: str = Field(..., min_length=15)
    category_id: str
    subcategory: Optional[str] = None
    state: Optional[str] = "Telangana"
    district: Optional[str] = "Hyderabad"
    location_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    preferred_language: Optional[str] = "en"
    
    # Optional hints for priority calculation
    severity_hint: Optional[str] = "MEDIUM"  # LOW, MEDIUM, HIGH, CRITICAL
    affected_people_hint: Optional[str] = "INDIVIDUAL"  # INDIVIDUAL, LOCALITY, COMMUNITY, LARGE_PUBLIC
    public_infrastructure_impact: Optional[bool] = False
    vulnerability_flag: Optional[bool] = False

class ComplaintUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location_address: Optional[str] = None
    preferred_language: Optional[str] = None

class ComplaintStatusHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    from_status: Optional[str] = None
    to_status: str
    remarks: Optional[str] = None
    created_at: datetime
    changed_by: Optional[UserResponse] = None

class ComplaintAssignmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    officer_id: str
    officer: Optional[UserResponse] = None
    department_id: Optional[str] = None
    remarks: Optional[str] = None
    is_active: bool
    assigned_at: datetime

class ComplaintCommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    user_id: str
    message: str
    is_internal: bool
    created_at: datetime
    author: Optional[UserResponse] = None

class ComplaintAttachmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    file_name: str
    file_url: str
    file_type: Optional[str] = None
    file_size_bytes: int
    created_at: datetime

class ComplaintFeedbackResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    rating: int
    comment: Optional[str] = None
    is_satisfied: bool
    created_at: datetime

class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    ticket_number: str
    citizen_id: str
    title: str
    description: str
    category_id: str
    subcategory: Optional[str] = None
    department_id: Optional[str] = None
    state: str
    district: str
    location_address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    preferred_language: str
    status: str
    priority: str
    priority_reason: Optional[str] = None
    sla_hours: int
    sla_due_date: Optional[datetime] = None
    ai_sentiment: Optional[str] = None
    ai_confidence: Optional[float] = None
    duplicate_probability: Optional[float] = None
    is_duplicate: bool
    duplicate_of_id: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolution_proof_url: Optional[str] = None
    resolved_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    citizen: Optional[UserResponse] = None
    category: Optional[ComplaintCategoryResponse] = None
    department: Optional[DepartmentResponse] = None
    status_history: Optional[List[ComplaintStatusHistoryResponse]] = []
    assignments: Optional[List[ComplaintAssignmentResponse]] = []
    comments: Optional[List[ComplaintCommentResponse]] = []
    attachments: Optional[List[ComplaintAttachmentResponse]] = []
    feedback: Optional[ComplaintFeedbackResponse] = None

class ComplaintStatusUpdateRequest(BaseModel):
    status: str  # SUBMITTED, ACKNOWLEDGED, ASSIGNED, IN_PROGRESS, WAITING_FOR_INFORMATION, RESOLVED, REOPENED, CLOSED
    remarks: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolution_proof_url: Optional[str] = None

class ComplaintAssignmentRequest(BaseModel):
    officer_id: str
    department_id: Optional[str] = None
    remarks: Optional[str] = None

class ComplaintCommentRequest(BaseModel):
    message: str = Field(..., min_length=1)
    is_internal: bool = False

class ComplaintFeedbackRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None
    is_satisfied: bool = True

class PriorityOverrideRequest(BaseModel):
    priority: str  # LOW, MEDIUM, HIGH, CRITICAL
    reason: str = Field(..., min_length=5)
