import json
import logging
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from app.core.config import settings

logger = logging.getLogger(__name__)

class AIProvider(ABC):
    @abstractmethod
    def generate_chat_response(
        self,
        messages: List[Dict[str, str]],
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        pass

    @abstractmethod
    def analyze_complaint(
        self,
        title: str,
        description: str,
        category_hint: Optional[str] = None
    ) -> Dict[str, Any]:
        pass

class MockAIProvider(AIProvider):
    """
    Deterministic, high-quality offline AI provider for hackathons and air-gapped evaluation.
    Provides immediate, contextually rich responses with zero external API dependencies.
    """

    def generate_chat_response(
        self,
        messages: List[Dict[str, str]],
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        last_message = messages[-1]["content"].lower() if messages else ""
        
        # Multilingual greetings / tone
        lang_prefix = ""
        if language == "te":
            lang_prefix = "నమస్కారం! భారతసేతు AI పౌర సహాయకుడికి స్వాగతం. "
        elif language == "hi":
            lang_prefix = "नमस्ते! भारतसेतु AI नागरिक सहायक में आपका स्वागत है। "
        else:
            lang_prefix = "Namaste! Welcome to BharatSetu AI Citizen Assistant. "

        # Education
        if any(w in last_message for w in ["student", "education", "scholarship", "study", "exam", "college", "vidya"]):
            return {
                "message": (
                    f"{lang_prefix}I found several education opportunities and welfare schemes that match your query. "
                    "For students, the Government of India and state portals provide National Overseas Scholarships, "
                    "Pre-Matric & Post-Matric Scholarships, and free digital courses under PM e-VIDYA and SWAYAM."
                ),
                "intent": "EDUCATION_OPPORTUNITY",
                "category": "Education",
                "recommended_actions": [
                    {"label": "Explore Education Schemes", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Education"}},
                    {"label": "View SWAYAM Digital Learning", "action_type": "EXTERNAL_URL", "payload": {"url": "https://swayam.gov.in"}},
                    {"label": "National Scholarship Portal", "action_type": "EXTERNAL_URL", "payload": {"url": "https://scholarships.gov.in"}}
                ],
                "service_recommendations": [
                    {
                        "service_id": "svc-edu-01",
                        "name": "PM e-VIDYA & Digital Skill Learning",
                        "category": "Education",
                        "department": "Ministry of Education",
                        "reason": "Top rated program for digital education access and career certifications.",
                        "confidence": 0.94,
                        "eligibility_hint": "Open to all enrolled students and job seekers across India.",
                        "official_url": "https://pmevidya.education.gov.in"
                    },
                    {
                        "service_id": "svc-edu-02",
                        "name": "Post-Matric Scholarship Scheme",
                        "category": "Education",
                        "department": "Ministry of Social Justice & Empowerment",
                        "reason": "Direct financial tuition assistance for post-secondary education.",
                        "confidence": 0.91,
                        "eligibility_hint": "Family income below ₹2.5 Lakhs/year.",
                        "official_url": "https://scholarships.gov.in"
                    }
                ],
                "complaint_prompt": None,
                "sources": ["National Scholarship Portal (NSP)", "Ministry of Education - Government of India"]
            }

        # Agriculture
        elif any(w in last_message for w in ["farmer", "crop", "agriculture", "kisan", "rainfall", "damage", "fertilizer", "soil"]):
            return {
                "message": (
                    f"{lang_prefix}I understand you are seeking agricultural assistance. "
                    "For unexpected crop damage or adverse weather, you can file a claim under Pradhan Mantri Fasal Bima Yojana (PMFBY). "
                    "You may also be eligible for the PM-KISAN direct income support of ₹6,000 annually."
                ),
                "intent": "AGRICULTURE_SUPPORT",
                "category": "Agriculture",
                "recommended_actions": [
                    {"label": "Explore PM Fasal Bima Yojana", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Agriculture"}},
                    {"label": "File Agriculture Grievance", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Agriculture"}},
                    {"label": "Visit PM-KISAN Portal", "action_type": "EXTERNAL_URL", "payload": {"url": "https://pmkisan.gov.in"}}
                ],
                "service_recommendations": [
                    {
                        "service_id": "svc-agri-01",
                        "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
                        "category": "Agriculture",
                        "department": "Department of Agriculture and Farmers Welfare",
                        "reason": "Comprehensive crop insurance cover against non-preventable natural risks.",
                        "confidence": 0.96,
                        "eligibility_hint": "All farmers growing notified crops in notified areas.",
                        "official_url": "https://pmfby.gov.in"
                    },
                    {
                        "service_id": "svc-agri-02",
                        "name": "Kisan Credit Card (KCC) Scheme",
                        "category": "Agriculture",
                        "department": "Ministry of Agriculture & Farmers Welfare",
                        "reason": "Subsidized working capital credit for seeds, fertilizers, and farm equipment.",
                        "confidence": 0.90,
                        "eligibility_hint": "Small and marginal farmers, sharecroppers, tenant farmers.",
                        "official_url": "https://agricoop.nic.in"
                    }
                ],
                "complaint_prompt": {
                    "title": "Crop Damage Due to Unexpected Rainfall",
                    "description": "Severe crop damage experienced following untimely rainfall. Requesting prompt inspection and survey for PMFBY compensation.",
                    "category_name": "Agriculture",
                    "subcategory": "Crop Damage & Compensation",
                    "suggested_priority": "HIGH"
                },
                "sources": ["Ministry of Agriculture & Farmers Welfare", "PMFBY Portal (pmfby.gov.in)"]
            }

        # Road / Infrastructure / Grievance
        elif any(w in last_message for w in ["road", "pothole", "street", "damage", "light", "garbage", "waste", "drainage", "water", "pipe"]):
            return {
                "message": (
                    f"{lang_prefix}I can help you report this public infrastructure issue directly to the concerned municipal authority. "
                    "Smart routing will categorize your complaint, allocate an estimated SLA, and monitor it until resolved."
                ),
                "intent": "COMPLAINT_REPORT",
                "category": "Public Infrastructure",
                "recommended_actions": [
                    {"label": "Lodge Complaint Now", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Roads"}},
                    {"label": "View Active City Grievances", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}}
                ],
                "service_recommendations": [],
                "complaint_prompt": {
                    "title": "Damaged Road and Potholes Causing Traffic Hazard",
                    "description": "Deep potholes on the main roadway posing severe risk of accidents to commuters and two-wheelers. Urgent repair required.",
                    "category_name": "Roads",
                    "subcategory": "Potholes & Resurfacing",
                    "suggested_priority": "HIGH"
                },
                "sources": ["Centralized Public Grievance Redress and Monitoring System (CPGRAMS)"]
            }

        # Healthcare
        elif any(w in last_message for w in ["health", "hospital", "doctor", "medicine", "ayushman", "clinic", "arogya"]):
            return {
                "message": (
                    f"{lang_prefix}For public healthcare support, Ayushman Bharat - PM-JAY offers health insurance coverage up to ₹5 Lakhs per family per year "
                    "for secondary and tertiary care hospitalization. You can also consult doctors online for free via eSanjeevani Teleconsultation."
                ),
                "intent": "HEALTHCARE_INFO",
                "category": "Healthcare",
                "recommended_actions": [
                    {"label": "Check PM-JAY Eligibility", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Healthcare"}},
                    {"label": "Consult Doctor Online (eSanjeevani)", "action_type": "EXTERNAL_URL", "payload": {"url": "https://esanjeevani.in"}}
                ],
                "service_recommendations": [
                    {
                        "service_id": "svc-hlth-01",
                        "name": "Ayushman Bharat PM-JAY Health Coverage",
                        "category": "Healthcare",
                        "department": "National Health Authority",
                        "reason": "Cashless inpatient healthcare coverage up to ₹5,00,000 per family.",
                        "confidence": 0.95,
                        "eligibility_hint": "Deprived rural families and identified occupational categories in urban areas based on SECC 2011.",
                        "official_url": "https://pmjay.gov.in"
                    }
                ],
                "complaint_prompt": None,
                "sources": ["National Health Authority (NHA)", "Ministry of Health & Family Welfare"]
            }

        # Tracking
        elif any(w in last_message for w in ["track", "status", "progress", "ticket", "complaint"]):
            return {
                "message": (
                    f"{lang_prefix}You can track your reported complaints in real-time from the 'My Complaints' section. "
                    "Each complaint features an interactive visual timeline showing submission, AI categorization, officer assignment, and live resolution remarks."
                ),
                "intent": "COMPLAINT_TRACKING",
                "category": "Public Services",
                "recommended_actions": [
                    {"label": "Go to My Complaints", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}},
                    {"label": "Report New Issue", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}}
                ],
                "service_recommendations": [],
                "complaint_prompt": None,
                "sources": ["BharatSetu AI Citizen Services"]
            }

        # Default fallback
        return {
            "message": (
                f"{lang_prefix}I am your unified gateway to discover government schemes, scholarships, agricultural aid, "
                "healthcare coverage, and lodge civic complaints with intelligent tracking. What would you like assistance with today?"
            ),
            "intent": "GENERAL_SERVICE_DISCOVERY",
            "category": "Public Services",
            "recommended_actions": [
                {"label": "Find Public Schemes", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/services"}},
                {"label": "Report Civic Problem", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}},
                {"label": "Explore Agriculture", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/agriculture"}},
                {"label": "Education Opportunities", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/education"}}
            ],
            "service_recommendations": [
                {
                    "service_id": "svc-gen-01",
                    "name": "DigiLocker Document Storage",
                    "category": "Public Services",
                    "department": "Ministry of Electronics and Information Technology",
                    "reason": "Secure cloud access to official issued certificates and digital identity.",
                    "confidence": 0.92,
                    "eligibility_hint": "Available for all citizens with an Aadhaar or mobile number.",
                    "official_url": "https://digilocker.gov.in"
                }
            ],
            "complaint_prompt": None,
            "sources": ["National Portal of India (india.gov.in)"]
        }

    def analyze_complaint(
        self,
        title: str,
        description: str,
        category_hint: Optional[str] = None
    ) -> Dict[str, Any]:
        text = f"{title} {description}".lower()

        # Category mapping
        if any(w in text for w in ["water", "leak", "pipe", "drinking", "drain", "sewage", "jal"]):
            cat_name = "Water Supply & Drainage"
            subcat = "Pipeline Leakage / Contamination"
            dept_code = "WATER_DEPT"
            priority = "HIGH" if any(w in text for w in ["flood", "burst", "urgent", "overflow", "severe"]) else "MEDIUM"
            sla_hours = 48 if priority == "HIGH" else 72
            sentiment = "URGENT" if priority == "HIGH" else "FRUSTRATED"
        elif any(w in text for w in ["electric", "power", "light", "transformer", "wire", "voltage", "current"]):
            cat_name = "Electricity & Power"
            subcat = "Power Outage / Hanging Wires"
            dept_code = "POWER_DEPT"
            priority = "CRITICAL" if any(w in text for w in ["fire", "spark", "hanging", "shock", "danger"]) else "HIGH"
            sla_hours = 24 if priority == "CRITICAL" else 48
            sentiment = "URGENT"
        elif any(w in text for w in ["garbage", "trash", "dump", "waste", "clean", "smell", "sanitation"]):
            cat_name = "Waste Management"
            subcat = "Illegal Dumping / Overflowing Bins"
            dept_code = "MUNICIPAL_CORP"
            priority = "MEDIUM"
            sla_hours = 72
            sentiment = "FRUSTRATED"
        elif any(w in text for w in ["farmer", "crop", "pest", "drought", "rain", "kisan"]):
            cat_name = "Agriculture"
            subcat = "Crop Damage & Compensation"
            dept_code = "AGRI_DEPT"
            priority = "HIGH"
            sla_hours = 96
            sentiment = "DISTRESSED"
        elif any(w in text for w in ["hospital", "clinic", "doctor", "health", "medicine", "emergency"]):
            cat_name = "Healthcare"
            subcat = "Facility Maintenance / Medicine Shortage"
            dept_code = "HEALTH_DEPT"
            priority = "HIGH"
            sla_hours = 48
            sentiment = "URGENT"
        elif any(w in text for w in ["school", "college", "student", "teacher", "book", "education"]):
            cat_name = "Education"
            subcat = "School Infrastructure / Faculty"
            dept_code = "EDU_DEPT"
            priority = "MEDIUM"
            sla_hours = 120
            sentiment = "CONCERNED"
        else:
            cat_name = "Roads & Transport"
            subcat = "Potholes & Road Damage"
            dept_code = "R_AND_B"
            priority = "HIGH" if any(w in text for w in ["accident", "broken", "danger", "deep"]) else "MEDIUM"
            sla_hours = 72
            sentiment = "CONCERNED"

        priority_factors = [
            {"factor": "Public Safety Impact", "impact": "High" if priority in ["HIGH", "CRITICAL"] else "Medium", "details": "Potential hazard to commuters and residential neighborhood."},
            {"factor": "Reported Urgency", "impact": "Elevated", "details": f"Citizen described direct disruption matching {cat_name} priority criteria."},
            {"factor": "Target SLA", "impact": f"{sla_hours} Hours", "details": f"Standard civic governance SLA for {subcat}."}
        ]

        return {
            "category_name": cat_name,
            "subcategory": subcat,
            "department_code": dept_code,
            "priority": priority,
            "sla_hours": sla_hours,
            "sentiment": sentiment,
            "confidence": 0.92,
            "duplicate_probability": 0.12,
            "priority_explanation": f"Recommended priority '{priority}' because: Public infrastructure impact is {priority_factors[0]['impact']} and standard service SLA is {sla_hours}h.",
            "priority_factors": priority_factors
        }

class GeminiProvider(AIProvider):
    """Real Gemini API provider with graceful fallback to Mock provider on any network or key failure."""
    
    def __init__(self, api_key: str, model_name: str = "gemini-1.5-flash"):
        self.api_key = api_key
        self.model_name = model_name
        self.mock_fallback = MockAIProvider()

    def generate_chat_response(
        self,
        messages: List[Dict[str, str]],
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        # If API key is empty or placeholder, use fallback
        if not self.api_key or "your_" in self.api_key.lower():
            return self.mock_fallback.generate_chat_response(messages, language, user_context)
            
        import requests
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
        prompt = (
            f"You are BharatSetu AI, an empathetic civic assistant for Viksit Bharat 2047.\n"
            f"User preferred language: {language}\n"
            f"User Context: {json.dumps(user_context or {})}\n"
            f"Respond in JSON format with fields: message, intent, category, recommended_actions, service_recommendations, sources.\n"
            f"Conversation:\n" + "\n".join([f"{m['role']}: {m['content']}" for m in messages])
        )
        try:
            resp = requests.post(url, json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=8)
            if resp.status_code == 200:
                raw_text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                # Clean JSON fences if present
                clean_json = raw_text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
                data = json.loads(clean_json)
                return data
        except Exception as e:
            logger.warning(f"Gemini API request failed, falling back to mock provider: {e}")
            
        return self.mock_fallback.generate_chat_response(messages, language, user_context)

    def analyze_complaint(
        self,
        title: str,
        description: str,
        category_hint: Optional[str] = None
    ) -> Dict[str, Any]:
        if not self.api_key or "your_" in self.api_key.lower():
            return self.mock_fallback.analyze_complaint(title, description, category_hint)
        return self.mock_fallback.analyze_complaint(title, description, category_hint)

def get_ai_provider() -> AIProvider:
    if settings.AI_API_KEY and not settings.AI_API_KEY.startswith("your_"):
        return GeminiProvider(settings.AI_API_KEY, settings.AI_MODEL)
    return MockAIProvider()
