from typing import Dict, Any, Optional
from app.ai.llm_client import get_ai_provider

def analyze_complaint_text(
    title: str,
    description: str,
    category_hint: Optional[str] = None
) -> Dict[str, Any]:
    """
    Enriches complaint submissions with AI category, subcategory,
    department routing, sentiment, and priority factors.
    """
    provider = get_ai_provider()
    return provider.analyze_complaint(title, description, category_hint)
