from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from datetime import datetime

class AIChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    language: Optional[str] = "en"
    user_context: Optional[Dict[str, Any]] = None

class RecommendedAction(BaseModel):
    label: str
    action_type: str  # "NAVIGATE_SERVICE", "CREATE_COMPLAINT", "EXTERNAL_URL", "ASK_QUERY"
    payload: Optional[Dict[str, Any]] = None

class ServiceRecommendationItem(BaseModel):
    service_id: str
    name: str
    category: str
    department: Optional[str] = None
    reason: str
    confidence: float
    eligibility_hint: Optional[str] = None
    official_url: Optional[str] = None

class ComplaintPromptData(BaseModel):
    title: str
    description: str
    category_id: Optional[str] = None
    category_name: Optional[str] = None
    subcategory: Optional[str] = None
    suggested_priority: Optional[str] = None

class AIChatResponse(BaseModel):
    conversation_id: str
    message: str
    intent: str
    category: Optional[str] = None
    recommended_actions: Optional[List[RecommendedAction]] = []
    service_recommendations: Optional[List[ServiceRecommendationItem]] = []
    complaint_prompt: Optional[ComplaintPromptData] = None
    sources: Optional[List[str]] = []
    disclaimer: str = "BharatSetu AI provides informational assistance. Verify official eligibility and application requirements through the relevant official authority."

class AIAnalyzeComplaintRequest(BaseModel):
    title: str
    description: str
    category_hint: Optional[str] = None
    district: Optional[str] = None

class PriorityFactor(BaseModel):
    factor: str
    impact: str
    details: str

class AIAnalyzeComplaintResponse(BaseModel):
    category_id: Optional[str] = None
    category_name: str
    subcategory: str
    department_code: str
    priority: str  # LOW, MEDIUM, HIGH, CRITICAL
    sla_hours: int
    sentiment: str  # URGENT, FRUSTRATED, NEUTRAL, INFORMATIVE
    confidence: float
    duplicate_probability: float
    priority_explanation: str
    priority_factors: List[PriorityFactor]

class DuplicateComplaintMatch(BaseModel):
    id: str
    ticket_number: str
    title: str
    status: str
    similarity_score: float
    created_at: datetime
    location: str

class AIDetectDuplicateRequest(BaseModel):
    title: str
    description: str
    category_id: Optional[str] = None
    district: Optional[str] = None

class AIDetectDuplicateResponse(BaseModel):
    is_possible_duplicate: bool
    duplicate_probability: float
    match_reason: Optional[str] = None
    matches: List[DuplicateComplaintMatch] = []

class AIRecommendServicesRequest(BaseModel):
    query: Optional[str] = None
    category: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    is_farmer: Optional[bool] = None
    is_student: Optional[bool] = None
    limit: Optional[int] = 6

class AIRecommendServicesResponse(BaseModel):
    recommendations: List[ServiceRecommendationItem]
    explanation: str
