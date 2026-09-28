from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.models.service import Scheme
from app.schemas.service import SchemeResponse

router = APIRouter(prefix="/schemes", tags=["Schemes"])

@router.get("", response_model=List[SchemeResponse])
def list_schemes(
    category_id: Optional[str] = None,
    ministry: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    q = db.query(Scheme).filter(Scheme.is_active == True)
    if category_id:
        q = q.filter(Scheme.category_id == category_id)
    if ministry:
        q = q.filter(Scheme.ministry.ilike(f"%{ministry}%"))
    if search:
        search_filter = f"%{search}%"
        q = q.filter(
            Scheme.name.ilike(search_filter) |
            Scheme.objective.ilike(search_filter) |
            Scheme.target_group.ilike(search_filter)
        )

    return q.order_by(Scheme.created_at.desc()).offset(skip).limit(limit).all()

@router.get("/{scheme_id}", response_model=SchemeResponse)
def get_scheme(scheme_id: str, db: Session = Depends(get_db)):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        from app.core.errors import NotFoundException
        raise NotFoundException("Scheme")
    return scheme
