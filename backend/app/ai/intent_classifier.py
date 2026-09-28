import re
from typing import Dict, Any

INTENT_PATTERNS = {
    "EDUCATION_OPPORTUNITY": [r"\beducation\b", r"\bscholarship\b", r"\bstudent\b", r"\bskill\b", r"\bstudy\b", r"\bcollege\b", r"\bexam\b", r"\bvidya\b"],
    "AGRICULTURE_SUPPORT": [r"\bfarm\b", r"\bfarmer\b", r"\bcrop\b", r"\bkisan\b", r"\bfertilizer\b", r"\bseed\b", r"\brainfall\b", r"\bweather\b", r"\bmandi\b"],
    "HEALTHCARE_INFO": [r"\bhealth\b", r"\bhospital\b", r"\bdoctor\b", r"\bmedicine\b", r"\bayushman\b", r"\bclinic\b", r"\barogya\b", r"\bmedical\b"],
    "FINANCIAL_INCLUSION": [r"\bbank\b", r"\bloan\b", r"\bpension\b", r"\bjan dhan\b", r"\bcredit\b", r"\bsubsidy\b", r"\bfinancial\b", r"\bassistance\b"],
    "SUSTAINABILITY_REPORT": [r"\bgarbage\b", r"\bwaste\b", r"\bpollution\b", r"\bdumping\b", r"\btree\b", r"\bwater leak\b", r"\benvironment\b"],
    "COMPLAINT_REPORT": [r"\bcomplaint\b", r"\breport\b", r"\bissue\b", r"\bbroken\b", r"\bdamage\b", r"\bpothole\b", r"\bgrievance\b", r"\bfix\b"],
    "COMPLAINT_TRACKING": [r"\btrack\b", r"\bstatus\b", r"\bticket\b", r"\bprogress\b", r"\bmy complaint\b"]
}

def classify_intent(text: str) -> Dict[str, Any]:
    text_lower = text.lower()
    matches = {}
    for intent, patterns in INTENT_PATTERNS.items():
        score = 0
        for pattern in patterns:
            if re.search(pattern, text_lower):
                score += 1
        if score > 0:
            matches[intent] = score

    if not matches:
        return {
            "primary_intent": "GENERAL_SERVICE_DISCOVERY",
            "confidence": 0.70,
            "category": "Public Services"
        }

    best_intent = max(matches, key=matches.get)
    category_map = {
        "EDUCATION_OPPORTUNITY": "Education",
        "AGRICULTURE_SUPPORT": "Agriculture",
        "HEALTHCARE_INFO": "Healthcare",
        "FINANCIAL_INCLUSION": "Financial Inclusion",
        "SUSTAINABILITY_REPORT": "Sustainability",
        "COMPLAINT_REPORT": "Civic Grievance",
        "COMPLAINT_TRACKING": "Public Services",
        "GENERAL_SERVICE_DISCOVERY": "Public Services"
    }

    return {
        "primary_intent": best_intent,
        "confidence": min(0.98, 0.75 + (matches[best_intent] * 0.08)),
        "category": category_map.get(best_intent, "Public Services")
    }
