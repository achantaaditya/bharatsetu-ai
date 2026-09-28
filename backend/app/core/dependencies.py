from typing import Generator, Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.core.errors import UnauthorizedException, ForbiddenException
from app.models.user import User

bearer_scheme = HTTPBearer(auto_error=False)

def get_current_user(
    token_auth: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db)
) -> User:
    if not token_auth:
        raise UnauthorizedException("Authentication token required")
    
    token = token_auth.credentials
    try:
        payload = decode_token(token)
        user_id = payload.get("sub")
        if not user_id:
            raise UnauthorizedException("Invalid token payload")
    except jwt.ExpiredSignatureError:
        raise UnauthorizedException("Token has expired")
    except Exception:
        raise UnauthorizedException("Invalid authentication token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise UnauthorizedException("User not found")
    if not user.is_active:
        raise UnauthorizedException("User account is inactive")
        
    return user

def get_optional_user(
    token_auth: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    db: Session = Depends(get_db)
) -> Optional[User]:
    if not token_auth:
        return None
    try:
        payload = decode_token(token_auth.credentials)
        user_id = payload.get("sub")
        if user_id:
            return db.query(User).filter(User.id == user_id, User.is_active == True).first()
    except Exception:
        return None
    return None

def require_roles(allowed_roles: List[str]):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        user_roles = [ur.role.name for ur in current_user.roles] if current_user.roles else ["CITIZEN"]
        # SUPER_ADMIN has access to everything
        if "SUPER_ADMIN" in user_roles:
            return current_user
        if not any(role in allowed_roles for role in user_roles):
            raise ForbiddenException(f"Operation requires one of the roles: {', '.join(allowed_roles)}")
        return current_user
    return role_checker
