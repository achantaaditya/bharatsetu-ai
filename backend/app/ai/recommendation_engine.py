from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.service import Service, ServiceCategory
from app.models.user import User

def recommend_services_for_user(
    db: Session,
    user: Optional[User] = None,
    query: Optional[str] = None,
    category_slug: Optional[str] = None,
    is_farmer: Optional[bool] = None,
    is_student: Optional[bool] = None,
    limit: int = 6
) -> Dict[str, Any]:
    """
    Hybrid recommendation engine combining user demographic signals,
    stated query intent, and service categorization tags.
    """
    q = db.query(Service).filter(Service.is_active == True)
    
    # Infer demographic profile from user if available
    user_state = "All India"
    user_district = "All Districts"
    user_farmer = is_farmer
    user_student = is_student

    if user and user.profile:
        user_state = user.profile.state or user_state
        user_district = user.profile.district or user_district
        if user_farmer is None:
            user_farmer = user.profile.is_farmer
        if user_student is None:
            user_student = user.profile.is_student

    if category_slug:
        q = q.join(ServiceCategory).filter(ServiceCategory.slug == category_slug)

    services = q.all()
    results = []

    query_terms = set(query.lower().split()) if query else set()

    for s in services:
        score = 0.5  # Base relevance
        reason_parts = []

        # Tag/Name matching
        s_text = f"{s.name} {s.description} {s.tags or ''} {s.eligibility or ''}".lower()
        if query_terms:
            overlap = sum(1 for term in query_terms if term in s_text)
            if overlap > 0:
                score += min(0.35, overlap * 0.1)
                reason_parts.append("Matches your search keywords")

        # Demographic alignment
        cat_name = s.category.name if s.category else ""
        if user_farmer and "agri" in cat_name.lower():
            score += 0.25
            reason_parts.append("Matched for agricultural community profile")
        if user_student and "edu" in cat_name.lower():
            score += 0.25
            reason_parts.append("Matched for student learning & scholarship opportunities")

        # Geographic match
        if s.state in [user_state, "All India"]:
            score += 0.05
            reason_parts.append(f"Available in {s.state}")

        confidence = round(min(0.98, max(0.55, score)), 2)
        reason_text = " • ".join(reason_parts) if reason_parts else "General public citizen welfare service"

        results.append({
            "service_id": s.id,
            "name": s.name,
            "category": cat_name,
            "department": s.department.name if s.department else "Government Authority",
            "reason": reason_text,
            "confidence": confidence,
            "eligibility_hint": s.eligibility or "Open to all eligible citizens",
            "official_url": s.official_url
        })

    # Sort descending by confidence score
    sorted_recs = sorted(results, key=lambda x: x["confidence"], reverse=True)[:limit]

    return {
        "recommendations": sorted_recs,
        "explanation": f"Generated {len(sorted_recs)} tailored public service recommendations based on citizen profile and search criteria."
    }
