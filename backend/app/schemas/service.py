from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict
from datetime import datetime

class DepartmentBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    contact_email: Optional[str] = None
    phone: Optional[str] = None
    state: Optional[str] = "National"
    is_active: bool = True

class DepartmentResponse(DepartmentBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: datetime

class ServiceCategoryBase(BaseModel):
    name: str
    slug: str
    icon: Optional[str] = None
    description: Optional[str] = None

class ServiceCategoryResponse(ServiceCategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: datetime

class ServiceBase(BaseModel):
    name: str
    slug: str
    category_id: str
    department_id: Optional[str] = None
    description: str
    eligibility: Optional[str] = None
    required_documents: Optional[List[str]] = []
    application_process: Optional[str] = None
    official_url: Optional[str] = None
    state: Optional[str] = "All India"
    district: Optional[str] = "All Districts"
    is_active: bool = True
    is_scheme: bool = False
    tags: Optional[str] = None

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    eligibility: Optional[str] = None
    required_documents: Optional[List[str]] = None
    application_process: Optional[str] = None
    official_url: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    is_active: Optional[bool] = None
    tags: Optional[str] = None

class ServiceResponse(ServiceBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: datetime
    updated_at: datetime
    category: Optional[ServiceCategoryResponse] = None
    department: Optional[DepartmentResponse] = None
    is_saved: Optional[bool] = False

class SchemeBase(BaseModel):
    name: str
    code: str
    ministry: str
    category_id: str
    department_id: Optional[str] = None
    objective: str
    financial_outlay: Optional[str] = None
    benefit_type: Optional[str] = None
    target_group: Optional[str] = None
    eligibility_criteria: str
    application_url: Optional[str] = None
    guidelines_doc: Optional[str] = None
    is_active: bool = True

class SchemeResponse(SchemeBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: datetime
    updated_at: datetime
    category: Optional[ServiceCategoryResponse] = None
    department: Optional[DepartmentResponse] = None

class SavedServiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    service_id: str
    created_at: datetime
    service: Optional[ServiceResponse] = None
