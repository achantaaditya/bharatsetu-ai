import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Text, Integer, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class ComplaintCategory(Base):
    __tablename__ = "complaint_categories"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, nullable=False, index=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    default_department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    default_sla_hours = Column(Integer, default=72, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    complaints = relationship("Complaint", back_populates="category")

class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    ticket_number = Column(String(32), unique=True, nullable=False, index=True)
    citizen_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category_id = Column(String(36), ForeignKey("complaint_categories.id"), nullable=False, index=True)
    subcategory = Column(String(100), nullable=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True, index=True)
    
    state = Column(String(100), default="Telangana", nullable=False)
    district = Column(String(100), default="Hyderabad", nullable=False, index=True)
    location_address = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    preferred_language = Column(String(10), default="en", nullable=False)
    
    # Status: SUBMITTED, ACKNOWLEDGED, ASSIGNED, IN_PROGRESS, WAITING_FOR_INFORMATION, RESOLVED, REOPENED, CLOSED
    status = Column(String(50), default="SUBMITTED", nullable=False, index=True)
    
    # Priority: LOW, MEDIUM, HIGH, CRITICAL
    priority = Column(String(20), default="MEDIUM", nullable=False, index=True)
    priority_reason = Column(Text, nullable=True)
    sla_hours = Column(Integer, default=72, nullable=False)
    sla_due_date = Column(DateTime, nullable=True)
    
    # AI enrichment metrics
    ai_sentiment = Column(String(30), nullable=True)
    ai_confidence = Column(Float, default=0.85, nullable=True)
    duplicate_probability = Column(Float, default=0.0, nullable=True)
    is_duplicate = Column(Boolean, default=False, nullable=False)
    duplicate_of_id = Column(String(36), ForeignKey("complaints.id"), nullable=True)
    
    # Resolution details
    resolution_notes = Column(Text, nullable=True)
    resolution_proof_url = Column(String(500), nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    closed_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    citizen = relationship("User", back_populates="complaints", foreign_keys=[citizen_id])
    category = relationship("ComplaintCategory", back_populates="complaints")
    department = relationship("Department", back_populates="complaints")
    
    status_history = relationship("ComplaintStatusHistory", back_populates="complaint", cascade="all, delete-orphan", order_by="ComplaintStatusHistory.created_at")
    assignments = relationship("ComplaintAssignment", back_populates="complaint", cascade="all, delete-orphan")
    comments = relationship("ComplaintComment", back_populates="complaint", cascade="all, delete-orphan", order_by="ComplaintComment.created_at")
    attachments = relationship("ComplaintAttachment", back_populates="complaint", cascade="all, delete-orphan")
    feedback = relationship("ComplaintFeedback", back_populates="complaint", uselist=False, cascade="all, delete-orphan")

class ComplaintStatusHistory(Base):
    __tablename__ = "complaint_status_history"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    from_status = Column(String(50), nullable=True)
    to_status = Column(String(50), nullable=False)
    changed_by_user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    complaint = relationship("Complaint", back_populates="status_history")
    changed_by = relationship("User")

class ComplaintAssignment(Base):
    __tablename__ = "complaint_assignments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    officer_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    assigned_by_user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    remarks = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    assigned_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    complaint = relationship("Complaint", back_populates="assignments")
    officer = relationship("User", foreign_keys=[officer_id], back_populates="assigned_complaints")
    assigned_by = relationship("User", foreign_keys=[assigned_by_user_id])

class ComplaintComment(Base):
    __tablename__ = "complaint_comments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    message = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=False, nullable=False)  # Officer-only internal note vs citizen-visible
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    complaint = relationship("Complaint", back_populates="comments")
    author = relationship("User")

class ComplaintAttachment(Base):
    __tablename__ = "complaint_attachments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False, index=True)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_type = Column(String(100), nullable=True)
    file_size_bytes = Column(Integer, default=0)
    uploaded_by_user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    complaint = relationship("Complaint", back_populates="attachments")

class ComplaintFeedback(Base):
    __tablename__ = "complaint_feedback"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    complaint_id = Column(String(36), ForeignKey("complaints.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    citizen_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1 to 5
    comment = Column(Text, nullable=True)
    is_satisfied = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    complaint = relationship("Complaint", back_populates="feedback")
    citizen = relationship("User")
