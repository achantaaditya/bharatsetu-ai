from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.core.errors import NotFoundException
from app.models.user import User, Role, UserRole, Profile
from app.schemas.auth import UserResponse, ProfileUpdate
from app.routers.auth import format_user_response
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return format_user_response(current_user)

@router.patch("/me", response_model=UserResponse)
def update_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = current_user.profile
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)

    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, val)

    db.commit()
    db.refresh(current_user)
    return format_user_response(current_user)

@router.get("/officers", response_model=List[UserResponse])
def get_officers(
    current_user: User = Depends(require_roles(["OFFICER", "ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    officers = db.query(User).join(UserRole).join(Role).filter(
        Role.name.in_(["OFFICER", "ADMIN", "SUPER_ADMIN"]),
        User.is_active == True
    ).all()
    return [format_user_response(u) for u in officers]

@router.get("", response_model=List[UserResponse])
def list_users(
    role: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    q = db.query(User)
    if role:
        q = q.join(UserRole).join(Role).filter(Role.name == role.upper())
    if search:
        search_filter = f"%{search}%"
        q = q.filter(User.full_name.ilike(search_filter) | User.email.ilike(search_filter))

    users = q.order_by(User.created_at.desc()).offset(skip).limit(limit).all()
    return [format_user_response(u) for u in users]

@router.patch("/{user_id}/role")
def update_user_role(
    user_id: str,
    new_role: str,
    request: Request,
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise NotFoundException("User")

    role = db.query(Role).filter(Role.name == new_role.upper()).first()
    if not role:
        raise NotFoundException("Role")

    # Clear prior roles & assign new
    db.query(UserRole).filter(UserRole.user_id == user_id).delete()
    new_user_role = UserRole(user_id=user_id, role_id=role.id)
    db.add(new_user_role)
    db.commit()

    log_audit_event(
        db,
        action="USER_ROLE_CHANGED",
        entity_type="User",
        entity_id=user_id,
        user_id=current_user.id,
        audit_metadata={"new_role": new_role},
        ip_address=request.client.host if request.client else None
    )

    return {"success": True, "message": f"Role updated to {new_role}"}
