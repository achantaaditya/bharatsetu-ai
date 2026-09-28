from datetime import datetime, timezone
from typing import Dict, Any, Optional

def calculate_priority(
    category_name: str,
    severity: str = "MEDIUM",
    affected_scale: str = "INDIVIDUAL",  # INDIVIDUAL, LOCALITY, COMMUNITY, LARGE_PUBLIC
    public_infrastructure_impact: bool = False,
    vulnerability_flag: bool = False,
    created_at: Optional[datetime] = None
) -> Dict[str, Any]:
    """
    Transparent, fair, rule-based priority engine.
    Computes priority without discrimination, providing full human-readable justification.
    """
    score = 0
    reasons = []

    # Category base weight
    cat_lower = category_name.lower()
    if any(k in cat_lower for k in ["electric", "power", "emergency", "fire", "danger"]):
        score += 35
        reasons.append("High-hazard category involving electricity/public safety (+35)")
    elif any(k in cat_lower for k in ["water", "sewage", "health", "hospital"]):
        score += 25
        reasons.append("Essential public health and water utility service (+25)")
    elif any(k in cat_lower for k in ["road", "transport", "waste"]):
        score += 15
        reasons.append("Civic infrastructure and sanitation category (+15)")
    else:
        score += 10
        reasons.append("Standard public service category (+10)")

    # Severity input
    if severity.upper() == "CRITICAL":
        score += 30
        reasons.append("Reported critical severity (+30)")
    elif severity.upper() == "HIGH":
        score += 20
        reasons.append("Reported high severity (+20)")
    elif severity.upper() == "MEDIUM":
        score += 10
        reasons.append("Reported medium severity (+10)")

    # Affected scale
    scale_upper = affected_scale.upper()
    if scale_upper == "LARGE_PUBLIC":
        score += 25
        reasons.append("Large public population impacted (+25)")
    elif scale_upper == "COMMUNITY":
        score += 15
        reasons.append("Neighborhood / community impacted (+15)")
    elif scale_upper == "LOCALITY":
        score += 10
        reasons.append("Street / locality impacted (+10)")

    # Public infrastructure impact
    if public_infrastructure_impact:
        score += 15
        reasons.append("Direct impact to shared public infrastructure (+15)")

    # Vulnerability indicator (senior citizens, schools, hospitals nearby)
    if vulnerability_flag:
        score += 10
        reasons.append("Vulnerability indicator flagged (e.g. school/hospital vicinity) (+10)")

    # Aging factor (time pending)
    if created_at:
        days_pending = (datetime.now(timezone.utc) - created_at.replace(tzinfo=timezone.utc)).days
        if days_pending > 7:
            score += 20
            reasons.append(f"Grievance pending for {days_pending} days (+20)")
        elif days_pending > 3:
            score += 10
            reasons.append(f"Grievance pending for {days_pending} days (+10)")

    # Map score to transparent priority tier
    if score >= 75:
        priority = "CRITICAL"
        sla_hours = 24
    elif score >= 50:
        priority = "HIGH"
        sla_hours = 48
    elif score >= 30:
        priority = "MEDIUM"
        sla_hours = 72
    else:
        priority = "LOW"
        sla_hours = 120

    explanation = (
        f"Priority '{priority}' (Score: {score}/100) recommended because:\n" +
        "\n".join([f" • {r}" for r in reasons]) +
        f"\nRecommended Resolution SLA: {sla_hours} hours."
    )

    return {
        "priority": priority,
        "score": score,
        "sla_hours": sla_hours,
        "reasons": reasons,
        "explanation": explanation
    }
