import random
from datetime import datetime, timedelta, timezone
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.complaint import (
    Complaint,
    ComplaintCategory,
    ComplaintStatusHistory,
    ComplaintAssignment,
    ComplaintComment,
    ComplaintFeedback,
)
from app.models.service import Department
from app.models.user import User
from app.schemas.complaint import ComplaintCreate, ComplaintStatusUpdateRequest
from app.services.priority_engine import calculate_priority
from app.services.audit_service import log_audit_event
from app.services.notification_service import create_notification
from app.ai.complaint_analyzer import analyze_complaint_text
from app.ai.duplicate_detector import detect_duplicates
from app.core.errors import NotFoundException, ForbiddenException, ValidationException

def generate_ticket_number(db: Session) -> str:
    year = datetime.now().year
    random_digits = random.randint(10000, 99999)
    ticket = f"BS-{year}-{random_digits}"
    # Ensure uniqueness
    while db.query(Complaint).filter(Complaint.ticket_number == ticket).first():
        random_digits = random.randint(10000, 99999)
        ticket = f"BS-{year}-{random_digits}"
    return ticket

def create_citizen_complaint(
    db: Session,
    citizen_id: str,
    payload: ComplaintCreate,
    ip_address: Optional[str] = None
) -> Complaint:
    # 1. Lookup Category
    category = db.query(ComplaintCategory).filter(ComplaintCategory.id == payload.category_id).first()
    if not category:
        category = db.query(ComplaintCategory).first()
        if not category:
            raise NotFoundException("Category", "No complaint categories found")

    cat_name = category.name

    # 2. AI Complaint Analysis
    ai_analysis = analyze_complaint_text(payload.title, payload.description, cat_name)

    # 3. Duplicate Detection
    dup_result = detect_duplicates(
        db,
        title=payload.title,
        description=payload.description,
        category_id=category.id,
        district=payload.district
    )

    # 4. Priority and SLA Calculation
    prio_result = calculate_priority(
        category_name=cat_name,
        severity=payload.severity_hint or "MEDIUM",
        affected_scale=payload.affected_people_hint or "INDIVIDUAL",
        public_infrastructure_impact=payload.public_infrastructure_impact or False,
        vulnerability_flag=payload.vulnerability_flag or False
    )

    ticket_number = generate_ticket_number(db)
    sla_hours = prio_result["sla_hours"]
    sla_due = datetime.now(timezone.utc) + timedelta(hours=sla_hours)

    # Determine department
    department_id = category.default_department_id
    if not department_id:
        dept = db.query(Department).first()
        department_id = dept.id if dept else None

    # Check top duplicate if any
    top_dup_id = dup_result["matches"][0]["id"] if dup_result["matches"] else None

    # 5. Create Complaint
    complaint = Complaint(
        ticket_number=ticket_number,
        citizen_id=citizen_id,
        title=payload.title,
        description=payload.description,
        category_id=category.id,
        subcategory=payload.subcategory or ai_analysis.get("subcategory"),
        department_id=department_id,
        state=payload.state or "Telangana",
        district=payload.district or "Hyderabad",
        location_address=payload.location_address,
        latitude=payload.latitude,
        longitude=payload.longitude,
        preferred_language=payload.preferred_language or "en",
        status="SUBMITTED",
        priority=prio_result["priority"],
        priority_reason=prio_result["explanation"],
        sla_hours=sla_hours,
        sla_due_date=sla_due,
        ai_sentiment=ai_analysis.get("sentiment", "NEUTRAL"),
        ai_confidence=ai_analysis.get("confidence", 0.90),
        duplicate_probability=dup_result["duplicate_probability"],
        is_duplicate=dup_result["is_possible_duplicate"],
        duplicate_of_id=top_dup_id
    )

    db.add(complaint)
    db.commit()
    db.refresh(complaint)

    # 6. Initial Status History
    status_entry = ComplaintStatusHistory(
        complaint_id=complaint.id,
        from_status=None,
        to_status="SUBMITTED",
        changed_by_user_id=citizen_id,
        remarks="Complaint filed by citizen. AI auto-categorization and transparent priority assigned."
    )
    db.add(status_entry)
    db.commit()

    # 7. Audit Log
    log_audit_event(
        db,
        action="COMPLAINT_CREATED",
        entity_type="Complaint",
        entity_id=complaint.id,
        user_id=citizen_id,
        audit_metadata={
            "ticket_number": ticket_number,
            "priority": complaint.priority,
            "category": cat_name,
            "is_duplicate": complaint.is_duplicate
        },
        ip_address=ip_address
    )

    # 8. Notification to Citizen
    create_notification(
        db,
        user_id=citizen_id,
        title="Complaint Registered Successfully",
        message=f"Your grievance {ticket_number} ('{complaint.title}') has been logged. Priority: {complaint.priority} (SLA: {sla_hours}h).",
        notification_type="COMPLAINT_UPDATE",
        link_url=f"/complaints/{complaint.id}"
    )

    return complaint

def update_complaint_status(
    db: Session,
    complaint_id: str,
    payload: ComplaintStatusUpdateRequest,
    user_id: str,
    user_role: str,
    ip_address: Optional[str] = None
) -> Complaint:
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    # Permissions: Only OFFICER or ADMIN can change status, except Citizen can confirm CLOSED or REOPEN
    if user_role == "CITIZEN":
        if payload.status not in ["REOPENED", "CLOSED"]:
            raise ForbiddenException("Citizens can only reopen or close their resolved complaints")
        if complaint.citizen_id != user_id:
            raise ForbiddenException("Access denied to another citizen's complaint")

    prev_status = complaint.status
    complaint.status = payload.status

    if payload.status == "RESOLVED":
        complaint.resolved_at = datetime.now(timezone.utc)
        if payload.resolution_notes:
            complaint.resolution_notes = payload.resolution_notes
        if payload.resolution_proof_url:
            complaint.resolution_proof_url = payload.resolution_proof_url
    elif payload.status == "CLOSED":
        complaint.closed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(complaint)

    # Record status history
    history = ComplaintStatusHistory(
        complaint_id=complaint.id,
        from_status=prev_status,
        to_status=payload.status,
        changed_by_user_id=user_id,
        remarks=payload.remarks or f"Status changed to {payload.status}"
    )
    db.add(history)
    db.commit()

    # Audit log
    log_audit_event(
        db,
        action="COMPLAINT_STATUS_UPDATED",
        entity_type="Complaint",
        entity_id=complaint.id,
        user_id=user_id,
        audit_metadata={
            "ticket_number": complaint.ticket_number,
            "from_status": prev_status,
            "to_status": payload.status,
            "remarks": payload.remarks
        },
        ip_address=ip_address
    )

    # Notify citizen
    create_notification(
        db,
        user_id=complaint.citizen_id,
        title=f"Complaint Status: {payload.status}",
        message=f"Grievance {complaint.ticket_number} status was updated to {payload.status}. {payload.remarks or ''}",
        notification_type="COMPLAINT_UPDATE",
        link_url=f"/complaints/{complaint.id}"
    )

    return complaint

def assign_complaint_officer(
    db: Session,
    complaint_id: str,
    officer_id: str,
    department_id: Optional[str],
    assigned_by_id: str,
    remarks: Optional[str] = None
) -> ComplaintAssignment:
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    officer = db.query(User).filter(User.id == officer_id).first()
    if not officer:
        raise NotFoundException("Officer", "Assigned officer not found")

    # Deactivate prior active assignments
    db.query(ComplaintAssignment).filter(
        ComplaintAssignment.complaint_id == complaint.id,
        ComplaintAssignment.is_active == True
    ).update({"is_active": False})

    assignment = ComplaintAssignment(
        complaint_id=complaint.id,
        officer_id=officer_id,
        assigned_by_user_id=assigned_by_id,
        department_id=department_id or complaint.department_id,
        remarks=remarks,
        is_active=True
    )
    db.add(assignment)

    if department_id:
        complaint.department_id = department_id
    if complaint.status in ["SUBMITTED", "ACKNOWLEDGED"]:
        complaint.status = "ASSIGNED"

    db.commit()
    db.refresh(assignment)

    # Record history
    history = ComplaintStatusHistory(
        complaint_id=complaint.id,
        from_status=complaint.status,
        to_status="ASSIGNED",
        changed_by_user_id=assigned_by_id,
        remarks=f"Assigned to Officer {officer.full_name}. {remarks or ''}"
    )
    db.add(history)
    db.commit()

    # Notifications
    create_notification(
        db,
        user_id=officer_id,
        title="New Complaint Assigned",
        message=f"You have been assigned to handle grievance {complaint.ticket_number}: '{complaint.title}' (Priority: {complaint.priority}).",
        notification_type="ASSIGNMENT",
        link_url=f"/officer/complaints/{complaint.id}"
    )

    create_notification(
        db,
        user_id=complaint.citizen_id,
        title="Officer Assigned to Your Grievance",
        message=f"Officer {officer.full_name} has been assigned to grievance {complaint.ticket_number}.",
        notification_type="COMPLAINT_UPDATE",
        link_url=f"/complaints/{complaint.id}"
    )

    return assignment

def override_complaint_priority(
    db: Session,
    complaint_id: str,
    new_priority: str,
    reason: str,
    user_id: str,
    ip_address: Optional[str] = None
) -> Complaint:
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise NotFoundException("Complaint")

    old_priority = complaint.priority
    complaint.priority = new_priority
    complaint.priority_reason = (
        f"{complaint.priority_reason or ''}\n"
        f"[Officer Override on {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}]: "
        f"Changed from {old_priority} to {new_priority}. Justification: {reason}"
    )

    # Adjust SLA if upgraded to CRITICAL/HIGH
    if new_priority == "CRITICAL":
        complaint.sla_hours = 24
    elif new_priority == "HIGH":
        complaint.sla_hours = 48
    elif new_priority == "MEDIUM":
        complaint.sla_hours = 72
    else:
        complaint.sla_hours = 120

    complaint.sla_due_date = complaint.created_at + timedelta(hours=complaint.sla_hours)

    db.commit()
    db.refresh(complaint)

    log_audit_event(
        db,
        action="PRIORITY_OVERRIDE",
        entity_type="Complaint",
        entity_id=complaint.id,
        user_id=user_id,
        audit_metadata={
            "ticket_number": complaint.ticket_number,
            "old_priority": old_priority,
            "new_priority": new_priority,
            "reason": reason
        },
        ip_address=ip_address
    )

    return complaint
