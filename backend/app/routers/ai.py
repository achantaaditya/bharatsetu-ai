from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_optional_user
from app.models.user import User
from app.models.ai import AIConversation, AIMessage
from app.schemas.ai import (
    AIChatRequest,
    AIChatResponse,
    AIAnalyzeComplaintRequest,
    AIAnalyzeComplaintResponse,
    AIDetectDuplicateRequest,
    AIDetectDuplicateResponse,
    AIRecommendServicesRequest,
    AIRecommendServicesResponse
)
from app.ai.llm_client import get_ai_provider
from app.ai.complaint_analyzer import analyze_complaint_text
from app.ai.duplicate_detector import detect_duplicates
from app.ai.recommendation_engine import recommend_services_for_user

router = APIRouter(prefix="/ai", tags=["AI Engine"])

@router.post("/chat", response_model=AIChatResponse)
def chat_with_assistant(
    payload: AIChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    provider = get_ai_provider()
    user_id = current_user.id if current_user else None

    # Load or create conversation
    conversation = None
    if payload.conversation_id:
        conversation = db.query(AIConversation).filter(AIConversation.id == payload.conversation_id).first()
    
    if not conversation and user_id:
        conversation = AIConversation(
            user_id=user_id,
            title=payload.message[:40] + ("..." if len(payload.message) > 40 else ""),
            language=payload.language or "en"
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # Store user message
    if conversation:
        user_msg = AIMessage(
            conversation_id=conversation.id,
            sender_role="user",
            content=payload.message
        )
        db.add(user_msg)
        db.commit()

    # User context preparation
    user_context = payload.user_context or {}
    if current_user and current_user.profile:
        user_context.update({
            "name": current_user.full_name,
            "state": current_user.profile.state,
            "district": current_user.profile.district,
            "is_farmer": current_user.profile.is_farmer,
            "is_student": current_user.profile.is_student,
            "occupation": current_user.profile.occupation
        })

    # Generate response
    ai_raw = provider.generate_chat_response(
        messages=[{"role": "user", "content": payload.message}],
        language=payload.language or "en",
        user_context=user_context
    )

    conv_id = conversation.id if conversation else "guest-session"

    # Store assistant response
    if conversation:
        asst_msg = AIMessage(
            conversation_id=conversation.id,
            sender_role="assistant",
            content=ai_raw["message"],
            intent=ai_raw.get("intent"),
            category=ai_raw.get("category"),
            recommended_actions=ai_raw.get("recommended_actions"),
            service_recommendations=ai_raw.get("service_recommendations"),
            complaint_prompt=ai_raw.get("complaint_prompt"),
            sources=ai_raw.get("sources")
        )
        db.add(asst_msg)
        db.commit()

    return {
        "conversation_id": conv_id,
        "message": ai_raw["message"],
        "intent": ai_raw.get("intent", "GENERAL_SERVICE_DISCOVERY"),
        "category": ai_raw.get("category"),
        "recommended_actions": ai_raw.get("recommended_actions", []),
        "service_recommendations": ai_raw.get("service_recommendations", []),
        "complaint_prompt": ai_raw.get("complaint_prompt"),
        "sources": ai_raw.get("sources", []),
        "disclaimer": "BharatSetu AI provides informational assistance. Verify official eligibility and application requirements through the relevant official authority."
    }

@router.get("/conversations")
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    convs = db.query(AIConversation).filter(AIConversation.user_id == current_user.id).order_by(AIConversation.updated_at.desc()).all()
    return [{"id": c.id, "title": c.title, "language": c.language, "created_at": c.created_at} for c in convs]

@router.get("/conversations/{conversation_id}/messages")
def get_conversation_messages(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = db.query(AIMessage).filter(AIMessage.conversation_id == conversation_id).order_by(AIMessage.created_at.asc()).all()
    return messages

@router.post("/analyze-complaint", response_model=AIAnalyzeComplaintResponse)
def analyze_complaint_endpoint(payload: AIAnalyzeComplaintRequest):
    analysis = analyze_complaint_text(payload.title, payload.description, payload.category_hint)
    return analysis

@router.post("/detect-duplicate", response_model=AIDetectDuplicateResponse)
def detect_duplicate_endpoint(payload: AIDetectDuplicateRequest, db: Session = Depends(get_db)):
    result = detect_duplicates(
        db,
        title=payload.title,
        description=payload.description,
        category_id=payload.category_id,
        district=payload.district
    )
    return result

@router.post("/recommend-services", response_model=AIRecommendServicesResponse)
def recommend_services_endpoint(
    payload: AIRecommendServicesRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db)
):
    return recommend_services_for_user(
        db,
        user=current_user,
        query=payload.query,
        category_slug=payload.category,
        is_farmer=payload.is_farmer,
        is_student=payload.is_student,
        limit=payload.limit or 6
    )
