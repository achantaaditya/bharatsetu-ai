from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_optional_user, require_roles
from app.core.errors import NotFoundException, ConflictException
from app.models.service import Service, ServiceCategory, Department, SavedService
from app.models.user import User
from app.schemas.service import (
    ServiceResponse,
    ServiceCreate,
    ServiceUpdate,
    ServiceCategoryResponse,
    DepartmentResponse,
    SavedServiceResponse
)

router = APIRouter(prefix="/services", tags=["Services & Schemes"])

@router.get("/categories/all", response_model=List[ServiceCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(ServiceCategory).all()

@router.get("/departments/all", response_model=List[DepartmentResponse])
def get_departments(db: Session = Depends(get_db)):
    return db.query(Department).filter(Department.is_active == True).all()

@router.get("/saved", response_model=List[SavedServiceResponse])
def get_saved_services(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(SavedService).filter(SavedService.user_id == current_user.id).all()

@router.get("", response_model=List[ServiceResponse])
def list_services(
    search: Optional[str] = None,
    category: Optional[str] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
    is_scheme: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    q = db.query(Service).filter(Service.is_active == True)

    if category:
        q = q.join(ServiceCategory).filter(
            (ServiceCategory.slug == category.lower()) | (ServiceCategory.name.ilike(f"%{category}%"))
        )
    if search:
        search_filter = f"%{search}%"
        q = q.filter(
            Service.name.ilike(search_filter) |
            Service.description.ilike(search_filter) |
            Service.tags.ilike(search_filter)
        )
    if state and state != "All India":
        q = q.filter(Service.state.in_([state, "All India"]))
    if is_scheme is not None:
        q = q.filter(Service.is_scheme == is_scheme)

    services = q.order_by(Service.created_at.desc()).offset(skip).limit(limit).all()

    # Determine saved status if user is authenticated
    saved_ids = set()
    if current_user:
        saved_records = db.query(SavedService.service_id).filter(SavedService.user_id == current_user.id).all()
        saved_ids = {r[0] for r in saved_records}

    result = []
    for s in services:
        s_resp = ServiceResponse.model_validate(s)
        s_resp.is_saved = s.id in saved_ids
        result.append(s_resp)

    return result

@router.get("/{service_id}", response_model=ServiceResponse)
def get_service_by_id(
    service_id: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    s = db.query(Service).filter(Service.id == service_id).first()
    if not s:
        raise NotFoundException("Service")

    s_resp = ServiceResponse.model_validate(s)
    if current_user:
        saved = db.query(SavedService).filter(
            SavedService.user_id == current_user.id,
            SavedService.service_id == service_id
        ).first()
        s_resp.is_saved = bool(saved)

    return s_resp

@router.post("", response_model=ServiceResponse, status_code=status.HTTP_201_CREATED)
def create_service(
    payload: ServiceCreate,
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    service = Service(**payload.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service

@router.patch("/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: str,
    payload: ServiceUpdate,
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise NotFoundException("Service")

    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(service, k, v)

    db.commit()
    db.refresh(service)
    return service

@router.delete("/{service_id}")
def delete_service(
    service_id: str,
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise NotFoundException("Service")

    db.delete(service)
    db.commit()
    return {"success": True, "message": "Service removed successfully"}

@router.post("/{service_id}/save", response_model=SavedServiceResponse)
def save_service(
    service_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise NotFoundException("Service")

    existing = db.query(SavedService).filter(
        SavedService.user_id == current_user.id,
        SavedService.service_id == service_id
    ).first()
    if existing:
        return existing

    saved = SavedService(user_id=current_user.id, service_id=service_id)
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return saved

@router.delete("/{service_id}/save")
def unsave_service(
    service_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(SavedService).filter(
        SavedService.user_id == current_user.id,
        SavedService.service_id == service_id
    ).delete()
    db.commit()
    return {"success": True, "message": "Service removed from bookmarks"}
