import re
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.complaint import Complaint

def clean_tokens(text: str) -> set:
    words = re.findall(r"\w+", text.lower())
    stop_words = {"the", "a", "an", "in", "on", "at", "to", "for", "is", "of", "and", "or", "my", "our", "this", "that", "there", "are", "with"}
    return {w for w in words if w not in stop_words and len(w) > 2}

def compute_similarity(text1: str, text2: str) -> float:
    set1 = clean_tokens(text1)
    set2 = clean_tokens(text2)
    if not set1 or not set2:
        return 0.0
    intersection = set1.intersection(set2)
    union = set1.union(set2)
    return len(intersection) / len(union)

def detect_duplicates(
    db: Session,
    title: str,
    description: str,
    category_id: Optional[str] = None,
    district: Optional[str] = None,
    exclude_complaint_id: Optional[str] = None,
    threshold: float = 0.55
) -> Dict[str, Any]:
    """
    Scans recent complaints in similar category/location to identify potential duplicates.
    Transparently informs the citizen without suppressing or auto-deleting.
    """
    query = db.query(Complaint).filter(Complaint.status != "CLOSED")
    if category_id:
        query = query.filter(Complaint.category_id == category_id)
    if district:
        query = query.filter(Complaint.district == district)
    if exclude_complaint_id:
        query = query.filter(Complaint.id != exclude_complaint_id)

    candidates = query.order_by(Complaint.created_at.desc()).limit(30).all()
    input_text = f"{title} {description}"

    matches = []
    max_score = 0.0

    for item in candidates:
        candidate_text = f"{item.title} {item.description}"
        sim = compute_similarity(input_text, candidate_text)
        
        # Boost if title has strong match
        title_sim = compute_similarity(title, item.title)
        combined_score = (sim * 0.7) + (title_sim * 0.3)

        if combined_score >= threshold:
            matches.append({
                "id": item.id,
                "ticket_number": item.ticket_number,
                "title": item.title,
                "status": item.status,
                "similarity_score": round(combined_score, 2),
                "created_at": item.created_at,
                "location": f"{item.district}, {item.state}"
            })
            if combined_score > max_score:
                max_score = combined_score

    is_duplicate = len(matches) > 0 and max_score >= threshold
    reason = None
    if is_duplicate:
        top_match = sorted(matches, key=lambda x: x["similarity_score"], reverse=True)[0]
        reason = f"Highly similar to existing report '{top_match['title']}' ({top_match['ticket_number']}) filed in {top_match['location']}."

    return {
        "is_possible_duplicate": is_duplicate,
        "duplicate_probability": round(max_score, 2),
        "match_reason": reason,
        "matches": sorted(matches, key=lambda x: x["similarity_score"], reverse=True)[:5]
    }
