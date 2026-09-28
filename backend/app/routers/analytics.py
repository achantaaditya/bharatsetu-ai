from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.schemas.analytics import (
    CitizenAnalyticsResponse,
    OfficerAnalyticsResponse,
    AdminAnalyticsResponse,
    ImpactMetricsResponse
)
from app.services.analytics_service import (
    get_citizen_analytics,
    get_officer_analytics,
    get_admin_analytics,
    get_public_impact_metrics
)

router = APIRouter(prefix="/analytics", tags=["Analytics & KPIs"])

@router.get("/citizen", response_model=CitizenAnalyticsResponse)
def citizen_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return get_citizen_analytics(db, current_user.id)

@router.get("/officer", response_model=OfficerAnalyticsResponse)
def officer_analytics(
    current_user: User = Depends(require_roles(["OFFICER", "ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    return get_officer_analytics(db, current_user.id)

@router.get("/admin", response_model=AdminAnalyticsResponse)
def admin_analytics(
    current_user: User = Depends(require_roles(["ADMIN", "SUPER_ADMIN"])),
    db: Session = Depends(get_db)
):
    return get_admin_analytics(db)

@router.get("/impact", response_model=ImpactMetricsResponse)
def public_impact_metrics(db: Session = Depends(get_db)):
    return get_public_impact_metrics(db)
