import re
from typing import Dict, Any

INTENT_PATTERNS = {
    "EDUCATION_OPPORTUNITY": [
        # English
        r"\beducation\b", r"\bscholarship\b", r"\bstudent\b", r"\bskill\b", r"\bstudy\b", r"\bcollege\b", r"\bexam\b", r"\bvidya\b", r"\bdegree\b",
        # Hindi
        r"छात्र", r"विद्यार्थी", r"शिक्षा", r"छात्रवृत्ति", r"स्कॉलरशिप", r"पढ़ाई", r"कॉलेज", r"परीक्षा", r"कौशल",
        # Telugu
        r"విద్యార్థి", r"చదువు", r"స్కాలర్‌షిప్", r"విద్య", r"కాలేజ్", r"పరీక్ష", r"నైపుణ్యం"
    ],
    "AGRICULTURE_SUPPORT": [
        # English
        r"\bfarm\b", r"\bfarmer\b", r"\bcrop\b", r"\bkisan\b", r"\bfertilizer\b", r"\bseed\b", r"\brainfall\b", r"\bweather\b", r"\bmandi\b", r"\bharvest\b",
        # Hindi
        r"किसान", r"फसल", r"खेती", r"बारिश", r"खाद", r"बीज", r"कृषि", r"मंडी", r"नुकसान", r"मुआवजा",
        # Telugu
        r"రైతు", r"పంట", r"వ్యవసాయం", r"వర్షం", r"ఎరువు", r"విత్తనాలు", r"మద్దతు ధర", r"నష్టం"
    ],
    "HEALTHCARE_INFO": [
        # English
        r"\bhealth\b", r"\bhospital\b", r"\bdoctor\b", r"\bmedicine\b", r"\bayushman\b", r"\bclinic\b", r"\barogya\b", r"\bmedical\b", r"\btreatment\b",
        # Hindi
        r"स्वास्थ्य", r"अस्पताल", r"डॉक्टर", r"दवा", r"आयुष्मान", r"आरोग्य", r"इलाज", r"बीमारी",
        # Telugu
        r"ఆరోగ్యం", r"ఆసుపత్రి", r"డాక్టర్", r"మందులు", r"ఆయుష్మాన్", r"ఆరోగ్యశ్రీ", r"చికిత్స", r"వైద్యం"
    ],
    "FINANCIAL_INCLUSION": [
        # English
        r"\bbank\b", r"\bloan\b", r"\bpension\b", r"\bjan dhan\b", r"\bcredit\b", r"\bsubsidy\b", r"\bfinancial\b", r"\bassistance\b", r"\bmudra\b",
        # Hindi
        r"बैंक", r"ऋण", r"लोन", r"पेंशन", r"जन धन", r"सब्सिडी", r"आर्थिक", r"सहायता", r"मुद्रा", r"वृद्धावस्था",
        # Telugu
        r"బ్యాంకు", r"రుణం", r"లోన్", r"పింఛను", r"పెన్షన్", r"సబ్సిడీ", r"ఆర్థిక", r"ఆసరా", r"సహాయం"
    ],
    "SUSTAINABILITY_REPORT": [
        # English
        r"\bgarbage\b", r"\bwaste\b", r"\bpollution\b", r"\bdumping\b", r"\btree\b", r"\bwater leak\b", r"\benvironment\b", r"\bsolar\b",
        # Hindi
        r"कचरा", r"प्रदूषण", r"पर्यावरण", r"सौर ऊर्जा", r"गंदगी", r"पेड़",
        # Telugu
        r"చెత్త", r"కాలుష్యం", r"పర్యావరణం", r"సోలార్", r"మురుగు"
    ],
    "COMPLAINT_REPORT": [
        # English
        r"\bcomplaint\b", r"\breport\b", r"\bissue\b", r"\bbroken\b", r"\bdamage\b", r"\bpothole\b", r"\bgrievance\b", r"\bfix\b", r"\bproblem\b", r"\bleak\b", r"\bwire\b",
        # Hindi
        r"शिकायत", r"समस्या", r"टूटा", r"गड्ढा", r"खराब", r"सड़क", r"बिजली", r"तार", r"नाली", r"लीक",
        # Telugu
        r"ఫిర్యాదు", r"సమస్య", r"పాడైంది", r"గుంత", r"రోడ్డు", r"కరెంటు", r"తీగ", r"డ్రైనేజీ", r"లీకేజీ"
    ],
    "COMPLAINT_TRACKING": [
        # English
        r"\btrack\b", r"\bstatus\b", r"\bticket\b", r"\bprogress\b", r"\bmy complaint\b",
        # Hindi
        r"स्थिति", r"ट्रैक", r"प्रगति", r"शिकायत स्थिति",
        # Telugu
        r"స్టేటస్", r"ట్రాక్", r"పురోగతి", r"ఫిర్యాదు స్థితి"
    ]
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
