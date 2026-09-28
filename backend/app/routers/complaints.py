import os
import shutil
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, UploadFile, File, Request, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.dependencies import get_current_user, require_roles
from app.core.errors import NotFoundException, ForbiddenException, ValidationException
from app.models.user import User
from app.models.complaint import (
    Complaint,
    ComplaintCategory,
    ComplaintComment,
    ComplaintAttachment,
    ComplaintFeedback,
    ComplaintAssignment
)
from app.schemas.complaint import (
    ComplaintCreate,
    ComplaintUpdate,
    ComplaintResponse,
    ComplaintCategoryResponse,
    ComplaintStatusUpdateRequest,
    ComplaintAssignmentRequest,
    ComplaintCommentRequest,
    ComplaintCommentResponse,
    ComplaintFeedbackRequest,
    ComplaintFeedbackResponse,
    PriorityOverrideRequest
)
from app.services.complaint_service import (
    create_citizen_complaint,
    update_complaint_status,
    assign_complaint_officer,
    override_complaint_priority
)

router = APIRouter(prefix="/complaints", tags=["Complaints & Grievances"])

@router.get("/categories/all", response_model=List[ComplaintCategoryResponse])
def get_complaint_categories(db: Session = Depends(get_db)):
    return db.query(ComplaintCategory).all()

@router.post("", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
def lodge_complaint(
    payload: ComplaintCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else None
    return create_citizen_complaint(db, current_user.id, payload, ip_address=client_ip)

@router.get("", response_model=List[ComplaintResponse])
def list_complaints(
    status_filter: Optional[str] = Query(None, alias="status"),
    category_id: Optional[str] = None,
    priority: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    role = current_user.primary_role
    q = db.query(Complaint)

    # RBAC filtering
    if role == "CITIZEN":
        q = q.filter(Complaint.citizen_id == current_user.id)
    elif role == "OFFICER":
        # Officer sees assigned or unassigned in their department
        assigned_complaint_ids = db.query(ComplaintAssignment.complaint_id).filter(
            ComplaintAssignment.officer_id == current_user.id,
            ComplaintAssignment.is_active == True
        ).subquery()
        q = q.filter(Complaint.id.in_(assigned_complaint_ids))

    if status_filter:
        q = q.filter(Complaint.status == status_filter.upper())
    if category_id:
        q = q.filter(Complaint.category_id == category_id)
    if priority:
        q = q.filter(Complaint.priority == priority.upper())
    if search:
        search_term = f"%{search}%"
        q = q.filter(
            Complaint.title.ilike(search_term) |
            Complaint.ticket_number.ilike(search_term) |
            Complaint.description.ilike(search_term) |
            Complaint.district.ilike(search_term)
        )

    return q.order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    role = current_user.primary_role
    if role == "CITIZEN" and complaint.citizen_id != current_user.id:
        raise ForbiddenException("Access denied to another citizen's grievance")

    return complaint

@router.post("/{complaint_id}/status", response_model=ComplaintResponse)
def update_status(
    complaint_id: str,
    payload: ComplaintStatusUpdateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else None
    return update_complaint_status(
        db,
        complaint_id=complaint_id,
        payload=payload,
        user_id=current_user.id,
        user_role=current_user.primary_role,
        ip_address=client_ip
    )

@router.post("/{complaint_id}/assign")
def assign_officer(
    complaint_id: str,
    payload: ComplaintAssignmentRequest,
    current_user: User = Depends(require_roles(["OFFICER", "ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    assignment = assign_complaint_officer(
        db,
        complaint_id=complaint_id,
        officer_id=payload.officer_id,
        department_id=payload.department_id,
        assigned_by_id=current_user.id,
        remarks=payload.remarks
    )
    return {"success": True, "assignment_id": assignment.id, "message": "Officer assigned successfully"}

@router.post("/{complaint_id}/override-priority", response_model=ComplaintResponse)
def override_priority(
    complaint_id: str,
    payload: PriorityOverrideRequest,
    request: Request,
    current_user: User = Depends(require_roles(["OFFICER", "ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    client_ip = request.client.host if request.client else None
    return override_complaint_priority(
        db,
        complaint_id=complaint_id,
        new_priority=payload.priority.upper(),
        reason=payload.reason,
        user_id=current_user.id,
        ip_address=client_ip
    )

@router.post("/{complaint_id}/comments", response_model=ComplaintCommentResponse)
def post_comment(
    complaint_id: str,
    payload: ComplaintCommentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    # Citizens cannot post internal comments
    is_internal = payload.is_internal if current_user.primary_role != "CITIZEN" else False

    comment = ComplaintComment(
        complaint_id=complaint.id,
        user_id=current_user.id,
        message=payload.message,
        is_internal=is_internal
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

@router.post("/{complaint_id}/feedback", response_model=ComplaintFeedbackResponse)
def submit_feedback(
    complaint_id: str,
    payload: ComplaintFeedbackRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")
    if complaint.citizen_id != current_user.id:
        raise ForbiddenException("Only the lodging citizen can provide feedback")

    existing = db.query(ComplaintFeedback).filter(ComplaintFeedback.complaint_id == complaint_id).first()
    if existing:
        existing.rating = payload.rating
        existing.comment = payload.comment
        existing.is_satisfied = payload.is_satisfied
        db.commit()
        db.refresh(existing)
        return existing

    feedback = ComplaintFeedback(
        complaint_id=complaint.id,
        citizen_id=current_user.id,
        rating=payload.rating,
        comment=payload.comment,
        is_satisfied=payload.is_satisfied
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback

@router.post("/{complaint_id}/upload")
def upload_attachment(
    complaint_id: str,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_ext = os.path.splitext(file.filename)[1]
    safe_name = f"{complaint.id}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, safe_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_path)
    file_url = f"/uploads/{safe_name}"

    attachment = ComplaintAttachment(
        complaint_id=complaint.id,
        file_name=file.filename,
        file_url=file_url,
        file_type=file.content_type,
        file_size_bytes=file_size,
        uploaded_by_user_id=current_user.id
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    return {
        "success": True,
        "attachment_id": attachment.id,
        "file_url": file_url,
        "file_name": file.filename
    }
