import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class Department(Base):
    __tablename__ = "departments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(150), unique=True, nullable=False, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    contact_email = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    state = Column(String(100), default="National", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    services = relationship("Service", back_populates="department")
    schemes = relationship("Scheme", back_populates="department")
    complaints = relationship("Complaint", back_populates="department")

class ServiceCategory(Base):
    __tablename__ = "service_categories"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, nullable=False, index=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)
    icon = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    services = relationship("Service", back_populates="category")
    schemes = relationship("Scheme", back_populates="category")

class Service(Base):
    __tablename__ = "services"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(200), nullable=False, index=True)
    slug = Column(String(200), unique=True, nullable=False, index=True)
    category_id = Column(String(36), ForeignKey("service_categories.id"), nullable=False, index=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True, index=True)
    description = Column(Text, nullable=False)
    eligibility = Column(Text, nullable=True)
    required_documents = Column(JSON, nullable=True)  # List of document strings
    application_process = Column(Text, nullable=True)
    official_url = Column(String(500), nullable=True)
    state = Column(String(100), default="All India", nullable=False, index=True)
    district = Column(String(100), default="All Districts", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_scheme = Column(Boolean, default=False, nullable=False)
    tags = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    category = relationship("ServiceCategory", back_populates="services")
    department = relationship("Department", back_populates="services")
    saved_by_users = relationship("SavedService", back_populates="service", cascade="all, delete-orphan")

class Scheme(Base):
    __tablename__ = "schemes"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(250), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    ministry = Column(String(200), nullable=False)
    category_id = Column(String(36), ForeignKey("service_categories.id"), nullable=False, index=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True, index=True)
    objective = Column(Text, nullable=False)
    financial_outlay = Column(String(100), nullable=True)
    benefit_type = Column(String(100), nullable=True)  # Direct Benefit Transfer, Subsidy, Loan, In-Kind
    target_group = Column(String(250), nullable=True)
    eligibility_criteria = Column(Text, nullable=False)
    application_url = Column(String(500), nullable=True)
    guidelines_doc = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    category = relationship("ServiceCategory", back_populates="schemes")
    department = relationship("Department", back_populates="schemes")

class SavedService(Base):
    __tablename__ = "saved_services"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    service_id = Column(String(36), ForeignKey("services.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="saved_services")
    service = relationship("Service", back_populates="saved_by_users")
