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
    Deterministic, high-quality multilingual offline AI provider for hackathons and air-gapped evaluation.
    Provides immediate, contextually rich responses with zero external API dependencies across
    English, Hindi (हिंदी), and Telugu (తెలుగు).
    """

    def generate_chat_response(
        self,
        messages: List[Dict[str, str]],
        language: str = "en",
        user_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        last_message = messages[-1]["content"].lower() if messages else ""
        lang = (language or "en").lower()

        # ----------------------------------------------------------------------
        # 1. AGRICULTURE & CROP DAMAGE (రైతు / వ్యవసాయం / किसान / खेती)
        # ----------------------------------------------------------------------
        agri_words = [
            "farmer", "crop", "agriculture", "kisan", "rainfall", "damage", "fertilizer", "soil", "mandi", "harvest",
            "రైతు", "పంట", "వ్యవసాయం", "వర్షం", "ఎరువు", "నష్టం", "విత్తనాలు",
            "किसान", "फसल", "खेती", "बारिश", "खाद", "बीज", "कृषि", "नुकसान"
        ]
        if any(w in last_message for w in agri_words):
            if lang == "te":
                return {
                    "message": (
                        "నమస్కారం! భారతసేతు AI వ్యవసాయ సహాయక విభాగానికి స్వాగతం. "
                        "అకాల వర్షాలు లేదా ప్రతికూల వాతావరణం వల్ల పంట నష్టపోయిన రైతులకు 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన' (PMFBY) కింద తక్షణ పరిహారం అందుబాటులో ఉంది. "
                        "అలాగే అర్హులైన రైతులకు ఏటా ₹6,000 పెట్టుబడి సహాయం అందించే 'PM-KISAN' పథకం మరియు సబ్సిడీ కిసాన్ క్రెడిట్ కార్డ్ (KCC) రుణాల గురించి వివరాలు ఇక్కడ పొందవచ్చు."
                    ),
                    "intent": "AGRICULTURE_SUPPORT",
                    "category": "Agriculture",
                    "recommended_actions": [
                        {"label": "PM ఫసల్ బీమా వివరాలు", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Agriculture"}},
                        {"label": "పంట నష్టం ఫిర్యాదు నమోదు చేయండి", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Agriculture"}},
                        {"label": "PM-KISAN పోర్టల్ సందర్శించండి", "action_type": "EXTERNAL_URL", "payload": {"url": "https://pmkisan.gov.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-agri-01",
                            "name": "ప్రధాన మంత్రి ఫసల్ బీమా యోజన (PMFBY)",
                            "category": "Agriculture",
                            "department": "వ్యవసాయ & రైతు సంక్షేమ శాఖ",
                            "reason": "ప్రకృతి వైపరీత్యాల వల్ల పంట నష్టపోయినప్పుడు పూర్తి బీమా రక్షణ.",
                            "confidence": 0.98,
                            "eligibility_hint": "నోటిఫై చేయబడిన పంటలు సాగు చేసే రైతులందరికీ వర్తిస్తుంది.",
                            "official_url": "https://pmfby.gov.in"
                        },
                        {
                            "service_id": "svc-agri-02",
                            "name": "PM-KISAN సమ్మాన్ నిధి",
                            "category": "Agriculture",
                            "department": "వ్యవసాయ & రైతు సంక్షేమ మంత్రిత్వ శాఖ",
                            "reason": "రైతు కుటుంబాలకు ప్రతి ఏటా ₹6,000 ప్రత్యక్ష ఆర్థిక సహాయం.",
                            "confidence": 0.95,
                            "eligibility_hint": "భూమి యాజమాన్య హక్కులు కలిగిన చిన్న, సన్నకారు రైతులు.",
                            "official_url": "https://pmkisan.gov.in"
                        }
                    ],
                    "complaint_prompt": {
                        "title": "అకాల వర్షాల వల్ల పంట నష్టం సర్వే",
                        "description": "అకాల భారీ వర్షాల కారణంగా సాగు చేసిన పంట తీవ్రంగా దెబ్బతింది. PMFBY కింద తక్షణమే వ్యవసాయ సర్వే జరిపి నష్టపరిహారం మంజూరు చేయవలసినదిగా కోరుచున్నాను.",
                        "category_name": "Agriculture",
                        "subcategory": "Crop Damage & Compensation",
                        "suggested_priority": "HIGH"
                    },
                    "sources": ["వ్యవసాయ & రైతు సంక్షేమ మంత్రిత్వ శాఖ", "PMFBY పోర్టల్ (pmfby.gov.in)"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "नमस्ते! भारतसेतु AI कृषि सहायता सेवा में आपका स्वागत है। "
                        "यदि आपकी फसल अप्रत्याशित वर्षा या प्रतिकूल मौसम से प्रभावित हुई है, तो आप 'प्रधानमंत्री फसल बीमा योजना' (PMFBY) के तहत क्षतिपूर्ति का दावा कर सकते हैं। "
                        "इसके अतिरिक्त पात्र किसान 'पीएम-किसान' के तहत प्रतिवर्ष ₹6,000 की वित्तीय सहायता व रियायती किसान क्रेडिट कार्ड (KCC) ऋण प्राप्त कर सकते हैं।"
                    ),
                    "intent": "AGRICULTURE_SUPPORT",
                    "category": "Agriculture",
                    "recommended_actions": [
                        {"label": "पीएम फसल बीमा योजना देखें", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Agriculture"}},
                        {"label": "फसल क्षति शिकायत दर्ज करें", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Agriculture"}},
                        {"label": "पीएम-किसान पोर्टल पर जाएं", "action_type": "EXTERNAL_URL", "payload": {"url": "https://pmkisan.gov.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-agri-01",
                            "name": "प्रधानमंत्री फसल बीमा योजना (PMFBY)",
                            "category": "Agriculture",
                            "department": "कृषि एवं किसान कल्याण विभाग",
                            "reason": "प्राकृतिक आपदाओं से फसल क्षति होने पर संपूर्ण बीमा सुरक्षा।",
                            "confidence": 0.98,
                            "eligibility_hint": "अधिसूचित क्षेत्रों में अधिसूचित फसल उगाने वाले सभी किसान।",
                            "official_url": "https://pmfby.gov.in"
                        }
                    ],
                    "complaint_prompt": {
                        "title": "अप्रत्याशित बारिश से फसल क्षति का सर्वेक्षण",
                        "description": "बेमौसम बारिश के कारण खेतों में खड़ी फसल को भारी नुकसान हुआ है। कृपया शीघ्र सर्वेक्षण करवाकर PMFBY के तहत मुआवजा स्वीकृत करें।",
                        "category_name": "Agriculture",
                        "subcategory": "Crop Damage & Compensation",
                        "suggested_priority": "HIGH"
                    },
                    "sources": ["कृषि एवं किसान कल्याण मंत्रालय", "PMFBY पोर्टल (pmfby.gov.in)"]
                }
            else:
                return {
                    "message": (
                        "Namaste! Welcome to BharatSetu AI Citizen Assistant. "
                        "For agricultural and crop protection, you can file a claim under the Pradhan Mantri Fasal Bima Yojana (PMFBY) for crop damage compensation. "
                        "Eligible landholding farmers also receive ₹6,000 annually under PM-KISAN, and subsidized working capital loans via Kisan Credit Card (KCC)."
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

        # ----------------------------------------------------------------------
        # 2. EDUCATION & SCHOLARSHIPS (విద్యార్థి / చదువు / छात्र / छात्रवृत्ति)
        # ----------------------------------------------------------------------
        edu_words = [
            "student", "education", "scholarship", "study", "exam", "college", "vidya", "school", "degree",
            "విద్యార్థి", "చదువు", "స్కాలర్‌షిప్", "విద్య", "కాలేజ్", "పరీక్ష",
            "छात्र", "विद्यार्थी", "शिक्षा", "छात्रवृत्ति", "स्कॉलरशिप", "पढ़ाई", "कॉलेज"
        ]
        if any(w in last_message for w in edu_words):
            if lang == "te":
                return {
                    "message": (
                        "నమస్కారం! విద్యార్థులు మరియు యువత కోసం పలు ప్రధాన ప్రభుత్వ పథకాలు అందుబాటులో ఉన్నాయి. "
                        "నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (NSP) ద్వారా మెట్రిక్ అనంతర స్కాలర్‌షిప్‌లు, ఉచిత SWAYAM ఆన్‌లైన్ డిగ్రీ కోర్సులు మరియు "
                        "PMKVY నైపుణ్య శిక్షణా వోచర్లను విద్యార్థులు సులభంగా పొందవచ్చు."
                    ),
                    "intent": "EDUCATION_OPPORTUNITY",
                    "category": "Education",
                    "recommended_actions": [
                        {"label": "విద్యా పథకాలను అన్వేషించండి", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Education"}},
                        {"label": "SWAYAM డిజిటల్ లెర్నింగ్", "action_type": "EXTERNAL_URL", "payload": {"url": "https://swayam.gov.in"}},
                        {"label": "నేషనల్ స్కాలర్‌షిప్ పోర్టల్", "action_type": "EXTERNAL_URL", "payload": {"url": "https://scholarships.gov.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-edu-01",
                            "name": "PM e-VIDYA & డిజిటల్ స్కిల్ లెర్నింగ్",
                            "category": "Education",
                            "department": "విద్యా మంత్రిత్వ శాఖ",
                            "reason": "ఉచిత ఆన్‌లైన్ లెర్నింగ్ మరియు గుర్తింపు పొందిన సర్టిఫికేషన్లు.",
                            "confidence": 0.95,
                            "eligibility_hint": "భారతదేశంలోని విద్యార్థులందరికీ అందుబాటులో ఉంటుంది.",
                            "official_url": "https://pmevidya.education.gov.in"
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (NSP)", "కేంద్ర విద్యా మంత్రిత్వ శాఖ"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "नमस्ते! छात्रों और युवाओं के लिए कई प्रमुख सरकारी योजनाएं उपलब्ध हैं। "
                        "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) के तहत प्री/पोस्ट-मैट्रिक छात्रवृत्तियां, SWAYAM पर मुफ्त ऑनलाइन कोर्स और PMKVY कौशल प्रशिक्षण कार्यक्रम उपलब्ध हैं।"
                    ),
                    "intent": "EDUCATION_OPPORTUNITY",
                    "category": "Education",
                    "recommended_actions": [
                        {"label": "शिक्षा योजनाएं देखें", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Education"}},
                        {"label": "SWAYAM पोर्टल", "action_type": "EXTERNAL_URL", "payload": {"url": "https://swayam.gov.in"}},
                        {"label": "राष्ट्रीय छात्रवृत्ति पोर्टल", "action_type": "EXTERNAL_URL", "payload": {"url": "https://scholarships.gov.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-edu-01",
                            "name": "पीएम ई-विद्या और डिजिटल कौशल प्रशिक्षण",
                            "category": "Education",
                            "department": "शिक्षा मंत्रालय",
                            "reason": "मुफ्त डिजिटल शिक्षा व कैरियर सर्टिफिकेशन।",
                            "confidence": 0.94,
                            "eligibility_hint": "देश भर के सभी नामांकित छात्रों के लिए खुला।",
                            "official_url": "https://pmevidya.education.gov.in"
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["राष्ट्रीय छात्रवृत्ति पोर्टल", "शिक्षा मंत्रालय, भारत सरकार"]
                }
            else:
                return {
                    "message": (
                        "Namaste! Welcome to BharatSetu AI Citizen Assistant. "
                        "For students and youth, the Government of India provides pre/post-matric scholarships via the National Scholarship Portal, "
                        "free digital credit courses under SWAYAM, and skill development programs under PMKVY."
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
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["National Scholarship Portal (NSP)", "Ministry of Education - Government of India"]
                }

        # ----------------------------------------------------------------------
        # 3. HEALTHCARE & PM-JAY (ఆరోగ్యం / ఆసుపత్రి / स्वास्थ्य / अस्पताल)
        # ----------------------------------------------------------------------
        health_words = [
            "health", "hospital", "doctor", "medicine", "ayushman", "clinic", "arogya", "treatment",
            "ఆరోగ్యం", "ఆసుపత్రి", "డాక్టర్", "మందులు", "ఆయుష్మాన్", "ఆరోగ్యశ్రీ", "చికిత్స",
            "स्वास्थ्य", "अस्पताल", "दवा", "आयुष्मान", "आरोग्य", "इलाज"
        ]
        if any(w in last_message for w in health_words):
            if lang == "te":
                return {
                    "message": (
                        "నమస్కారం! ప్రజారోగ్య రక్షణ కోసం 'ఆయుష్మాన్ భారత్ - PM-JAY' పథకం ద్వారా ప్రతి అర్హత గల కుటుంబానికి ఏడాదికి ₹5 లక్షల ఉచిత నగదు రహిత చికిత్స లభిస్తుంది. "
                        "అలాగే 'eSanjeevani' ద్వారా ఇంటి నుంచే నిపుణులైన వైద్యులను ఉచితంగా ఫోన్ ద్వారా సంప్రదించవచ్చు."
                    ),
                    "intent": "HEALTHCARE_INFO",
                    "category": "Healthcare",
                    "recommended_actions": [
                        {"label": "PM-JAY అర్హత తనిఖీ", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Healthcare"}},
                        {"label": "eSanjeevani ఆన్‌లైన్ డాక్టర్", "action_type": "EXTERNAL_URL", "payload": {"url": "https://esanjeevani.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-hlth-01",
                            "name": "ఆయుష్మాన్ భారత్ PM-JAY హెల్త్ కవరేజ్",
                            "category": "Healthcare",
                            "department": "నేషనల్ హెల్త్ అథారిటీ",
                            "reason": "కుటుంబానికి ఏడాదికి ₹5,00,000 వరకు నగదు రహిత ఇన్ పేషెంట్ చికిత్స.",
                            "confidence": 0.96,
                            "eligibility_hint": "SECC 2011 డేటాబేస్ ప్రకారం గుర్తించబడిన నిరుపేద కుటుంబాలు.",
                            "official_url": "https://pmjay.gov.in"
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["నేషనల్ హెల్త్ అథారిటీ (NHA)", "కేంద్ర ఆరోగ్య మంత్రిత్వ శాఖ"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "नमस्ते! स्वास्थ्य सुरक्षा के लिए 'आयुष्मान भारत - PM-JAY' के तहत प्रति परिवार प्रति वर्ष ₹5 लाख तक का मुफ्त कैशलेस इलाज उपलब्ध है। "
                        "आप 'ई-संजीवनी' (eSanjeevani) के माध्यम से घर बैठे डॉक्टरों से मुफ्त टेली-परामर्श भी ले सकते हैं।"
                    ),
                    "intent": "HEALTHCARE_INFO",
                    "category": "Healthcare",
                    "recommended_actions": [
                        {"label": "पीएम-जेएवाई पात्रता जांचें", "action_type": "NAVIGATE_SERVICE", "payload": {"category": "Healthcare"}},
                        {"label": "ई-संजीवनी डॉक्टर परामर्श", "action_type": "EXTERNAL_URL", "payload": {"url": "https://esanjeevani.in"}}
                    ],
                    "service_recommendations": [
                        {
                            "service_id": "svc-hlth-01",
                            "name": "आयुष्मान भारत PM-JAY स्वास्थ्य सुरक्षा",
                            "category": "Healthcare",
                            "department": "राष्ट्रीय स्वास्थ्य प्राधिकरण",
                            "reason": "प्रति परिवार ₹5 लाख तक का कैशलेस अस्पताल उपचार।",
                            "confidence": 0.95,
                            "eligibility_hint": "सामाजिक, आर्थिक व जाति जनगणना (SECC) में चिन्हित परिवार।",
                            "official_url": "https://pmjay.gov.in"
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA)", "स्वास्थ्य एवं परिवार कल्याण मंत्रालय"]
                }
            else:
                return {
                    "message": (
                        "Namaste! For public healthcare support, Ayushman Bharat - PM-JAY offers health insurance coverage up to ₹5 Lakhs per family per year "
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
                            "eligibility_hint": "Deprived rural families and identified occupational categories based on SECC.",
                            "official_url": "https://pmjay.gov.in"
                        }
                    ],
                    "complaint_prompt": None,
                    "sources": ["National Health Authority (NHA)", "Ministry of Health & Family Welfare"]
                }

        # ----------------------------------------------------------------------
        # 4. ROADS, POTHOLES & CIVIC GRIEVANCES (రోడ్లు / గుంతలు / सड़क / गड्ढा)
        # ----------------------------------------------------------------------
        road_words = [
            "road", "pothole", "street", "potholes", "damage", "repair", "traffic",
            "రోడ్డు", "గుంతలు", "పాడైంది", "రహదారి", "ట్రాఫిక్",
            "सड़क", "गड्ढे", "टूटा", "खराब", "मरम्मत"
        ]
        if any(w in last_message for w in road_words):
            if lang == "te":
                return {
                    "message": (
                        "మీ ప్రాంతంలో పాడైపోయిన రహదారులు, ప్రమాదకరమైన గుంతల గురించి మీరు వెంటనే భారతసేతు పోర్టల్‌లో ఫిర్యాదును నమోదు చేయవచ్చు. "
                        "మా పారదర్శక రూల్-బేస్డ్ ప్రియారిటీ ఇంజిన్ రోడ్డు ప్రమాద తీవ్రతను బట్టి అధికారులకు వెంటనే నోటీసు పంపి SLA గడువును నిర్దేశిస్తుంది."
                    ),
                    "intent": "COMPLAINT_REPORT",
                    "category": "Public Infrastructure",
                    "recommended_actions": [
                        {"label": "ఇప్పుడే ఫిర్యాదు నమోదు చేయండి", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Roads"}},
                        {"label": "నగర ఫిర్యాదుల స్థితి చూడండి", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": {
                        "title": "ప్రధాన రహదారిపై ప్రమాదకర గుంతల మరమ్మతు",
                        "description": "రోడ్డుపై ఏర్పడిన పెద్ద గుంతల వల్ల ద్విచక్ర వాహనదారులు మరియు పాదచారులకు తీవ్ర ప్రమాదాలు జరిగే అవకాశం ఉంది. తక్షణమే తారు మరమ్మతులు చేపట్టవలసినదిగా కోరుచున్నాను.",
                        "category_name": "Roads",
                        "subcategory": "Potholes & Resurfacing",
                        "suggested_priority": "HIGH"
                    },
                    "sources": ["భారతసేతు పౌర సేవల విభాగం"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "सड़क पर बने गड्ढों या क्षतिग्रस्त मार्ग के संबंध में आप सीधे भारतसेतु पर शिकायत दर्ज कर सकते हैं। "
                        "हमारा पारदर्शी प्रायोरिटी इंजन दुर्घटना जोखिम के आधार पर उच्च प्राथमिकता तय कर नगर निगम को तत्काल सूचित करेगा।"
                    ),
                    "intent": "COMPLAINT_REPORT",
                    "category": "Public Infrastructure",
                    "recommended_actions": [
                        {"label": "अभी शिकायत दर्ज करें", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Roads"}},
                        {"label": "शिकायतों की सूची देखें", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": {
                        "title": "सड़क पर गड्ढों के कारण दुर्घटना का खतरा",
                        "description": "मुख्य मार्ग पर गहरे गड्ढे होने के कारण दोपहिया वाहनों और यात्रियों के लिए भारी खतरा बना हुआ है। कृपया शीघ्र पैचवर्क व मरम्मत करवाएं।",
                        "category_name": "Roads",
                        "subcategory": "Potholes & Resurfacing",
                        "suggested_priority": "HIGH"
                    },
                    "sources": ["केंद्रीय लोक शिकायत प्रणाली (CPGRAMS)"]
                }
            else:
                return {
                    "message": (
                        "I can help you report this public infrastructure issue directly to the concerned municipal authority. "
                        "Our transparent rule-based priority engine will score the safety risk, assign a statutory turnaround SLA, and monitor it until resolved."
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

        # ----------------------------------------------------------------------
        # 5. WATER, DRAINAGE & SEWAGE (నీరు / డ్రైనేజీ / पानी / नाली)
        # ----------------------------------------------------------------------
        water_words = [
            "water", "leak", "pipe", "drinking", "drain", "drainage", "sewage", "jal", "waste",
            "నీరు", "మంచినీరు", "మురుగు", "డ్రైనేజీ", "లీకేజీ", "పైపు", "చెత్త",
            "पानी", "जल", "नाली", "सीवर", "लीक", "कचरा", "गंदगी"
        ]
        if any(w in last_message for w in water_words):
            if lang == "te":
                return {
                    "message": (
                        "మంచినీటి పైప్‌లైన్ లీకేజీ, కలుషిత నీరు లేదా డ్రైనేజీ సమస్యల నివారణకు మీరు వెంటనే మున్సిపల్ విభాగానికి ఫిర్యాదు చేయవచ్చు. "
                        "ఆరోగ్య ముప్పు ఉన్నందున ఈ ఫిర్యాదుకు తక్షణ ప్రాధాన్యత ఇవ్వబడుతుంది."
                    ),
                    "intent": "COMPLAINT_REPORT",
                    "category": "Water Supply & Sanitation",
                    "recommended_actions": [
                        {"label": "డ్రైనేజీ / నీటి సమస్యపై ఫిర్యాదు", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Water"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": {
                        "title": "తాగునీటి లైన్ లీకేజీ మరియు మురుగు నీరు కలయిక",
                        "description": "ప్రధాన పైప్‌లైన్ లీకేజీ వల్ల తాగునీరు వృథా కావడంతో పాటు మురుగు నీరు కలుషితమవుతోంది. ప్రజారోగ్య రక్షణార్థం తక్షణ మరమ్మతులు అవసరం.",
                        "category_name": "Water",
                        "subcategory": "Pipeline Contamination",
                        "suggested_priority": "CRITICAL"
                    },
                    "sources": ["జల మండలి / మున్సిపల్ కార్పొరేషన్"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "पेयजल लाइन में रिसाव, गंदा पानी या सीवर जाम की समस्या के लिए आप तत्काल शिकायत दर्ज कर सकते हैं। "
                        "स्वास्थ्य सुरक्षा कारणों से जल जनित शिकायतों को प्राथमिकता दी जाती है।"
                    ),
                    "intent": "COMPLAINT_REPORT",
                    "category": "Water Supply & Sanitation",
                    "recommended_actions": [
                        {"label": "जल समस्या की शिकायत दर्ज करें", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Water"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": {
                        "title": "पेयजल पाइपलाइन में रिसाव व संदूषण",
                        "description": "मुख्य पेयजल लाइन में रिसाव के कारण दूषित पानी की आपूर्ति हो रही है। कृपया तत्काल पाइपलाइन की मरम्मत करवाएं।",
                        "category_name": "Water",
                        "subcategory": "Pipeline Contamination",
                        "suggested_priority": "CRITICAL"
                    },
                    "sources": ["जल संस्थान / नगर निगम"]
                }
            else:
                return {
                    "message": (
                        "For drinking water contamination, pipe bursts, or blocked sewage, you can submit an urgent grievance. "
                        "Public health and drinking water issues are automatically flagged with high life-safety priority for rapid turnaround."
                    ),
                    "intent": "COMPLAINT_REPORT",
                    "category": "Water Supply & Sanitation",
                    "recommended_actions": [
                        {"label": "Lodge Water Grievance", "action_type": "CREATE_COMPLAINT", "payload": {"category": "Water"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": {
                        "title": "Severe Water Contamination and Sewage Overflow",
                        "description": "Black sewage water is mixing into the drinking pipeline. Urgent repair and disinfection required.",
                        "category_name": "Water",
                        "subcategory": "Pipeline Contamination",
                        "suggested_priority": "CRITICAL"
                    },
                    "sources": ["Municipal Water Supply & Sewerage Board"]
                }

        # ----------------------------------------------------------------------
        # 6. COMPLAINT TRACKING (స్టేటస్ / ట్రాక్ / स्थिति)
        # ----------------------------------------------------------------------
        tracking_words = [
            "track", "status", "progress", "ticket", "complaint",
            "స్టేటస్", "ట్రాక్", "పురోగతి", "ఫిర్యాదు",
            "स्थिति", "ट्रैक", "प्रगति", "शिकायत"
        ]
        if any(w in last_message for w in tracking_words):
            if lang == "te":
                return {
                    "message": (
                        "మీరు నమోదు చేసిన ఫిర్యాదుల పురోగతిని 'నా ఫిర్యాదులు' విభాగం ద్వారా లైవ్‌గా ట్రాక్ చేయవచ్చు. "
                        "ప్రతి టికెట్ పై అధికారి కేటాయింపు, ప్రస్తుత స్థితి మరియు పరిష్కార వివరాలు కాలక్రమేణా కనిపిస్తాయి."
                    ),
                    "intent": "COMPLAINT_TRACKING",
                    "category": "Public Services",
                    "recommended_actions": [
                        {"label": "నా ఫిర్యాదుల స్థితి చూడండి", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}},
                        {"label": "కొత్త సమస్యను నమోదు చేయండి", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": None,
                    "sources": ["భారతసేతు పౌర సేవల విభాగం"]
                }
            elif lang == "hi":
                return {
                    "message": (
                        "आप अपनी दर्ज की गई शिकायतों की प्रगति 'मेरी शिकायतें' अनुभाग से सीधे ट्रैक कर सकते हैं। "
                        "प्रत्येक टिकट पर अधिकारी का नाम, निवारण समयसीमा (SLA) और वास्तविक स्थिति प्रदर्शित होती है।"
                    ),
                    "intent": "COMPLAINT_TRACKING",
                    "category": "Public Services",
                    "recommended_actions": [
                        {"label": "मेरी शिकायतें देखें", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints"}},
                        {"label": "नई शिकायत दर्ज करें", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}}
                    ],
                    "service_recommendations": [],
                    "complaint_prompt": None,
                    "sources": ["भारतसेतु नागरिक सेवाएं"]
                }
            else:
                return {
                    "message": (
                        "You can track your reported complaints in real-time from the 'My Complaints' section. "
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

        # ----------------------------------------------------------------------
        # 7. DEFAULT / GREETINGS / GENERAL DISCOVERY
        # ----------------------------------------------------------------------
        if lang == "te":
            return {
                "message": (
                    "నమస్కారం! భారతసేతు AI పౌర సహాయకుడికి స్వాగతం. "
                    "రైతు సంక్షేమ పథకాలు, విద్యార్థుల స్కాలర్‌షిప్‌లు, ఆయుష్మాన్ భారత్ హెల్త్‌కేర్, పింఛన్లు మరియు స్థానిక పౌర సమస్యల పరిష్కారం కోసం నేను మీకు సహాయం చేయగలను. "
                    "మీరు ఏ అంశంపై సమాచారం లేదా సహాయం కోరుకుంటున్నారు?"
                ),
                "intent": "GENERAL_SERVICE_DISCOVERY",
                "category": "Public Services",
                "recommended_actions": [
                    {"label": "రైతు పథకాలు", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/agriculture"}},
                    {"label": "విద్యా అవకాశాలు", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/education"}},
                    {"label": "ఆరోగ్య సేవలు", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/healthcare"}},
                    {"label": "ఫిర్యాదు నమోదు", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}}
                ],
                "service_recommendations": [
                    {
                        "service_id": "svc-gen-01",
                        "name": "డిజిలాకర్ డాక్యుమెంట్ స్టోరేజ్",
                        "category": "Public Services",
                        "department": "ఎలక్ట్రానిక్స్ & ఇన్ఫర్మేషన్ టెక్నాలజీ మంత్రిత్వ శాఖ",
                        "reason": "అధికారిక ధ్రువపత్రాలు మరియు గుర్తింపు కార్డులకు సురక్షిత క్లౌడ్ నిల్వ.",
                        "confidence": 0.95,
                        "eligibility_hint": "ఆధార్ లేదా మొబైల్ నంబర్ ఉన్న పౌరులందరికీ లభిస్తుంది.",
                        "official_url": "https://digilocker.gov.in"
                    }
                ],
                "complaint_prompt": None,
                "sources": ["భారత జాతీయ పోర్టల్ (india.gov.in)"]
            }
        elif lang == "hi":
            return {
                "message": (
                    "नमस्ते! भारतसेतु AI नागरिक सहायक में आपका स्वागत है। "
                    "मैं आपको सरकारी योजनाओं, छात्रवृत्तियों, कृषि अनुदान, आयुष्मान स्वास्थ्य सेवा और नागरिक शिकायतों के त्वरित समाधान में सहायता कर सकता हूँ। "
                    "आज आप किस विषय में जानकारी या सहायता चाहते हैं?"
                ),
                "intent": "GENERAL_SERVICE_DISCOVERY",
                "category": "Public Services",
                "recommended_actions": [
                    {"label": "कृषि एवं किसान योजनाएं", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/agriculture"}},
                    {"label": "शिक्षा व छात्रवृत्तियां", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/education"}},
                    {"label": "स्वास्थ्य सुरक्षा", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/healthcare"}},
                    {"label": "शिकायत दर्ज करें", "action_type": "NAVIGATE_SERVICE", "payload": {"path": "/complaints/new"}}
                ],
                "service_recommendations": [
                    {
                        "service_id": "svc-gen-01",
                        "name": "डिजिलॉकर सुरक्षित दस्तावेज़ भंडारण",
                        "category": "Public Services",
                        "department": "इलेक्ट्रॉनिक्स और सूचना प्रौद्योगिकी मंत्रालय",
                        "reason": "सरकारी प्रमाणपत्रों व पहचान पत्रों का सुरक्षित डिजिटल संग्रह।",
                        "confidence": 0.95,
                        "eligibility_hint": "आधार कार्ड या मोबाइल नंबर धारक सभी नागरिकों के लिए उपलब्ध।",
                        "official_url": "https://digilocker.gov.in"
                    }
                ],
                "complaint_prompt": None,
                "sources": ["राष्ट्रीय पोर्टल (india.gov.in)"]
            }
        else:
            return {
                "message": (
                    "Namaste! Welcome to BharatSetu AI Citizen Assistant. "
                    "I am your unified gateway to discover government schemes, scholarships, agricultural aid, "
                    "healthcare coverage, and lodge civic complaints with intelligent priority tracking. What would you like assistance with today?"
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
        if any(w in text for w in ["water", "leak", "pipe", "drinking", "drain", "sewage", "jal", "నీరు", "మంచినీరు", "మురుగు", "पानी"]):
            cat_name = "Water Supply & Drainage"
            subcat = "Pipeline Leakage / Contamination"
            dept_code = "WATER_DEPT"
            priority = "HIGH" if any(w in text for w in ["flood", "burst", "urgent", "overflow", "severe", "కలుషిత"]) else "MEDIUM"
            sla_hours = 48 if priority == "HIGH" else 72
            sentiment = "URGENT" if priority == "HIGH" else "FRUSTRATED"
        elif any(w in text for w in ["electric", "power", "light", "transformer", "wire", "voltage", "current", "spark", "కరెంటు", "విద్యుత్", "बिजली"]):
            cat_name = "Electricity & Power"
            subcat = "Power Outage / Hanging Wires"
            dept_code = "POWER_DEPT"
            priority = "CRITICAL" if any(w in text for w in ["fire", "spark", "hanging", "shock", "danger", "ప్రమాదం", "తీగ"]) else "HIGH"
            sla_hours = 24 if priority == "CRITICAL" else 48
            sentiment = "CRITICAL" if priority == "CRITICAL" else "URGENT"
        elif any(w in text for w in ["road", "pothole", "street", "damage", "bridge", "గుంతలు", "రోడ్డు", "सड़क", "गड्ढा"]):
            cat_name = "Roads & Public Infrastructure"
            subcat = "Potholes / Broken Asphalt"
            dept_code = "ROADS_DEPT"
            priority = "HIGH" if any(w in text for w in ["accident", "risk", "danger", "school", "hospital", "ప్రమాదం"]) else "MEDIUM"
            sla_hours = 72 if priority == "HIGH" else 120
            sentiment = "NEGATIVE"
        elif any(w in text for w in ["garbage", "waste", "trash", "sanitation", "dump", "చెత్త", "कचरा"]):
            cat_name = "Sanitation & Waste Management"
            subcat = "Uncollected Garbage / Waste Dumping"
            dept_code = "SANITATION_DEPT"
            priority = "MEDIUM"
            sla_hours = 48
            sentiment = "DISAPPOINTED"
        elif any(w in text for w in ["health", "hospital", "doctor", "clinic", "medicine", "ఆసుపత్రి", "అస్పताल"]):
            cat_name = "Public Healthcare & Sanitation"
            subcat = "Hospital Facilities / Medical Supplies"
            dept_code = "HEALTH_DEPT"
            priority = "HIGH"
            sla_hours = 48
            sentiment = "URGENT"
        elif any(w in text for w in ["farmer", "crop", "agriculture", "pest", "kisan", "రైతు", "పంట", "किसान"]):
            cat_name = "Agriculture & Irrigation"
            subcat = "Crop Advisory / Subsidy Grievance"
            dept_code = "AGRI_DEPT"
            priority = "HIGH"
            sla_hours = 72
            sentiment = "CONCERNED"
        else:
            cat_name = "General Public Administration"
            subcat = "Public Services Inquiry"
            dept_code = "GENERAL_ADMIN"
            priority = "MEDIUM"
            sla_hours = 72
            sentiment = "NEUTRAL"

        factors = [
            {"factor": "Public Safety Impact", "impact": "High" if priority in ["CRITICAL", "HIGH"] else "Moderate", "details": f"Assessed from incident indicators in '{cat_name}'"},
            {"factor": "Community Vulnerability", "impact": "Significant", "details": "Detected potential hazard to pedestrians and commuters"},
            {"factor": "Civic Service Urgency", "impact": priority, "details": f"Target SLA established at {sla_hours} hours"}
        ]

        return {
            "category_id": None,
            "category_name": cat_name,
            "subcategory": subcat,
            "department_code": dept_code,
            "priority": priority,
            "suggested_priority": priority,
            "sla_hours": sla_hours,
            "estimated_sla_hours": sla_hours,
            "sentiment": sentiment,
            "sentiment_score": 0.82,
            "duplicate_probability": 0.05,
            "priority_explanation": f"Complaint categorized under '{cat_name}' ({subcat}) with {priority} priority and {sla_hours}-hour turnaround SLA.",
            "priority_factors": factors,
            "extracted_factors": factors,
            "confidence": 0.94
        }

class GeminiProvider(AIProvider):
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
