from fastapi import APIRouter, Depends, status, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import jwt

from app.core.database import get_db
from app.core.security import verify_password, hash_password, create_access_token, create_refresh_token, decode_token
from app.core.config import settings
from app.core.errors import ConflictException, UnauthorizedException, NotFoundException
from app.core.dependencies import get_current_user
from app.models.user import User, Role, UserRole, Profile
from app.schemas.auth import UserRegister, UserLogin, TokenResponse, TokenRefreshRequest, UserResponse
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/auth", tags=["Authentication"])

def format_user_response(user: User) -> dict:
    role_name = user.primary_role
    profile_data = None
    if user.profile:
        profile_data = {
            "id": user.profile.id,
            "user_id": user.profile.user_id,
            "state": user.profile.state,
            "district": user.profile.district,
            "pin_code": user.profile.pin_code,
            "preferred_language": user.profile.preferred_language,
            "occupation": user.profile.occupation,
            "education_level": user.profile.education_level,
            "annual_income_range": user.profile.annual_income_range,
            "social_category": user.profile.social_category,
            "is_farmer": user.profile.is_farmer,
            "is_student": user.profile.is_student,
            "is_differently_abled": user.profile.is_differently_abled,
            "interests": user.profile.interests,
            "created_at": user.profile.created_at,
            "updated_at": user.profile.updated_at
        }
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "phone_number": user.phone_number,
        "role": role_name,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "profile": profile_data
    }

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, request: Request, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise ConflictException("An account with this email already exists")

    # Determine role
    requested_role_name = (payload.role or "CITIZEN").upper()
    role = db.query(Role).filter(Role.name == requested_role_name).first()
    if not role:
        role = db.query(Role).filter(Role.name == "CITIZEN").first()
        if not role:
            role = Role(name="CITIZEN", description="Standard citizen access")
            db.add(role)
            db.commit()
            db.refresh(role)

    # Create user
    new_user = User(
        email=payload.email.lower(),
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name,
        phone_number=payload.phone_number,
        is_active=True,
        is_verified=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Assign role
    user_role = UserRole(user_id=new_user.id, role_id=role.id)
    db.add(user_role)

    # Create default profile
    profile = Profile(
        user_id=new_user.id,
        state=payload.state or "Telangana",
        district=payload.district or "Hyderabad",
        preferred_language=payload.preferred_language or "en",
        is_farmer=payload.is_farmer or False,
        is_student=payload.is_student or False
    )
    db.add(profile)
    db.commit()
    db.refresh(new_user)

    client_ip = request.client.host if request.client else None
    log_audit_event(
        db,
        action="USER_REGISTER",
        entity_type="User",
        entity_id=new_user.id,
        user_id=new_user.id,
        audit_metadata={"email": new_user.email, "role": role.name},
        ip_address=client_ip
    )

    access_token = create_access_token(new_user.id, role.name, new_user.email)
    refresh_token = create_refresh_token(new_user.id)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": format_user_response(new_user)
    }

@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, request: Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise UnauthorizedException("Invalid email or password")
    if not user.is_active:
        raise UnauthorizedException("Account is disabled. Please contact administrator.")

    role_name = user.primary_role
    client_ip = request.client.host if request.client else None
    log_audit_event(
        db,
        action="USER_LOGIN",
        entity_type="User",
        entity_id=user.id,
        user_id=user.id,
        ip_address=client_ip
    )

    access_token = create_access_token(user.id, role_name, user.email)
    refresh_token = create_refresh_token(user.id)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": format_user_response(user)
    }

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(payload: TokenRefreshRequest, db: Session = Depends(get_db)):
    try:
        decoded = decode_token(payload.refresh_token, is_refresh=True)
        user_id = decoded.get("sub")
        if not user_id:
            raise UnauthorizedException("Invalid refresh token")
    except Exception:
        raise UnauthorizedException("Invalid or expired refresh token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise UnauthorizedException("User not found or inactive")

    role_name = user.primary_role
    access_token = create_access_token(user.id, role_name, user.email)
    new_refresh = create_refresh_token(user.id)

    return {
        "access_token": access_token,
        "refresh_token": new_refresh,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": format_user_response(user)
    }

@router.post("/logout")
def logout(request: Request, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    client_ip = request.client.host if request.client else None
    log_audit_event(
        db,
        action="USER_LOGOUT",
        entity_type="User",
        entity_id=current_user.id,
        user_id=current_user.id,
        ip_address=client_ip
    )
    return {"success": True, "message": "Logged out successfully"}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return format_user_response(current_user)
