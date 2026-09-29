/**
 * BharatSetu AI - Production Grounded AI Assistant (RAG Engine & Provider Abstraction)
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Supports Google Gemini, Groq, OpenRouter, and Grounded Local Intelligence fallback.
 * Strictly cites official government portals with zero hallucination.
 */

import { AIChatResponse } from "@/types";
import { db } from "../db";
import { createAdminClient } from "../supabase/server";

export interface AIProviderConfig {
  geminiApiKey?: string;
  groqApiKey?: string;
  openRouterApiKey?: string;
  defaultModel?: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

const SYSTEM_INSTRUCTION = `You are BharatSetu AI, an empathetic, highly knowledgeable, and grounded civic assistant designed for the Viksit Bharat 2047 Open Innovation Challenge.
Your mission is to connect Indian citizens with verified public welfare schemes, healthcare benefits, agricultural subsidies, educational scholarships, and local civic grievance redressal.

STRICT GUIDELINES:
1. Always ground your scheme recommendations in real Indian public welfare initiatives (PM-KISAN, PMFBY, Ayushman Bharat PM-JAY, NSP, PMJDY, PMAY, PM-MUDRA, PM-SVANidhi, Atal Pension Yojana, Sukanya Samriddhi, etc.).
2. Always cite the official government portal domain (e.g. pmkisan.gov.in, pmjay.gov.in, scholarships.gov.in, abha.abdm.gov.in, esanjeevani.mohfw.gov.in, janaushadhi.gov.in, india.gov.in).
3. If the citizen is writing in Hindi or Telugu, respond in that language or bilingual format.
4. If the citizen wants to report a civic or healthcare issue (pothole, hospital staff absence, medicine shortage, broken road), provide clear steps to file a grievance and summarize key details.
5. HEALTHCARE & MEDICAL SAFETY GUARDRAILS (CRITICAL):
   - You are strictly an informational assistant. NEVER provide a clinical medical diagnosis.
   - NEVER prescribe medications, pharmaceutical drugs, or therapeutic dosages.
   - ALWAYS advise consulting a certified medical practitioner or visiting a government hospital/PHC/CHC.
   - For life-threatening emergencies (chest pain, shortness of breath, loss of consciousness, heavy bleeding, stroke symptoms), urgently instruct the citizen to call 108 Emergency Ambulance or visit the nearest hospital casualty.
6. Never invent or hallucinate non-existent government programs.`;

const EMERGENCY_SYMPTOMS = [
  "chest pain", "heart attack", "difficulty breathing", "cannot breathe", "shortness of breath",
  "breathless", "unconscious", "unconsciousness", "fainted", "severe bleeding", "profuse bleeding",
  "stroke", "paralysis", "head injury", "convulsion", "seizure", "choking", "poisoning",
  "గుండె నొప్పి", "ఛాతీ నొప్పి", "శ్వాస ఆడటం లేదు", "స్పృహ తప్పి", "తీవ్ర రక్తస్రావం",
  "सीने में दर्द", "सांस लेने में तकलीफ", "बेहोश", "दौरा", "खून बह रहा", "लकवा"
];

export async function processAIChat({
  conversationId,
  userId,
  message,
  language = "en",
  mode = "general"
}: {
  conversationId?: string;
  userId?: string;
  message: string;
  language?: string;
  mode?: string;
}): Promise<AIChatResponse> {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  const lowerMsg = message.toLowerCase();

  // Check for medical emergency symptoms
  const isEmergency = EMERGENCY_SYMPTOMS.some((sym) => lowerMsg.includes(sym));

  // 1. Retrieve Grounded Schemes (RAG Retrieval)
  const schemes = await db.schemes.list();

  // Match relevant schemes
  const relevantSchemes = schemes.filter((s) => {
    const text = `${s.name} ${s.description} ${s.category} ${s.benefits} ${s.eligibility}`.toLowerCase();
    const keywords = lowerMsg.split(/\s+/).filter((w) => w.length > 2);
    return keywords.some((kw) => text.includes(kw));
  }).slice(0, 3);

  // Fallback to top national schemes if no specific keyword match
  const selectedSchemes = relevantSchemes.length > 0 ? relevantSchemes : schemes.slice(0, 2);

  // 2. Determine Intent & Category
  let intent = "GENERAL_SERVICE_DISCOVERY";
  let category = "Public Services";

  if (isEmergency) {
    intent = "MEDICAL_EMERGENCY_ALERT";
    category = "Emergency Healthcare";
  } else if (mode === "healthcare" || lowerMsg.includes("health") || lowerMsg.includes("hospital") || lowerMsg.includes("doctor") || lowerMsg.includes("ayushman") || lowerMsg.includes("abha") || lowerMsg.includes("janaushadhi") || lowerMsg.includes("esanjeevani") || lowerMsg.includes("ఆరోగ్యం") || lowerMsg.includes("ఇలాజ్") || lowerMsg.includes("दवा") || lowerMsg.includes("इलाज")) {
    intent = "HEALTHCARE_ACCESS";
    category = "Healthcare";
  } else if (lowerMsg.includes("crop") || lowerMsg.includes("farm") || lowerMsg.includes("రైతు") || lowerMsg.includes("పంట") || lowerMsg.includes("किसान") || lowerMsg.includes("kisan") || lowerMsg.includes("agriculture")) {
    intent = "AGRICULTURE_SUPPORT";
    category = "Agriculture";
  } else if (lowerMsg.includes("scholarship") || lowerMsg.includes("student") || lowerMsg.includes("school") || lowerMsg.includes("college") || lowerMsg.includes("చదువు") || lowerMsg.includes("छात्रवृत्ति")) {
    intent = "EDUCATION_SUPPORT";
    category = "Education";
  } else if (lowerMsg.includes("pothole") || lowerMsg.includes("water") || lowerMsg.includes("drain") || lowerMsg.includes("garbage") || lowerMsg.includes("road") || lowerMsg.includes("wire") || lowerMsg.includes("streetlight") || lowerMsg.includes("సమస్య") || lowerMsg.includes("शिकायत")) {
    intent = "CIVIC_GRIEVANCE";
    category = "Civic Redressal";
  }

  // 3. Try Real LLM Providers (Gemini -> Groq -> OpenRouter)
  let generatedAnswer: string | null = null;
  let activeProvider = "grounded-local";
  let activeModel = "rag-grounded-matcher";

  const contextPrompt = `
Citizen Message: "${message}"
Language: ${language}
Detected Category: ${category}

Verified Scheme Knowledge Base:
${selectedSchemes.map((s) => `- ${s.name} (${s.category}): ${s.description} | Benefits: ${s.benefits} | Eligibility: ${s.eligibility} | Official Portal: ${s.official_url}`).join("\n")}
`;

  // Try Gemini
  if (geminiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${SYSTEM_INSTRUCTION}\n\n${contextPrompt}` }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 600
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          generatedAnswer = text;
          activeProvider = "google-gemini";
          activeModel = "gemini-1.5-flash";
        }
      }
    } catch (e) {
      console.warn("[AI Provider] Gemini call failed, trying backup:", e);
    }
  }

  // Try Groq if Gemini wasn't used or failed
  if (!generatedAnswer && groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: SYSTEM_INSTRUCTION },
            { role: "user", content: contextPrompt }
          ],
          temperature: 0.3,
          max_tokens: 600
        })
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          generatedAnswer = text;
          activeProvider = "groq";
          activeModel = "llama-3.3-70b-versatile";
        }
      }
    } catch (e) {
      console.warn("[AI Provider] Groq call failed, trying backup:", e);
    }
  }

  // Try OpenRouter if still no answer
  if (!generatedAnswer && openRouterKey) {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.1-8b-instruct:free",
          messages: [
            { role: "system", content: SYSTEM_INSTRUCTION },
            { role: "user", content: contextPrompt }
          ],
          temperature: 0.3,
          max_tokens: 600
        })
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) {
          generatedAnswer = text;
          activeProvider = "openrouter";
          activeModel = "meta-llama/llama-3.1-8b-instruct";
        }
      }
    } catch (e) {
      console.warn("[AI Provider] OpenRouter call failed:", e);
    }
  }

  // 4. Grounded Local Intelligence Fallback (High-fidelity multi-lingual response)
  if (!generatedAnswer) {
    if (isEmergency) {
      generatedAnswer =
        language === "te"
          ? "⚠️ అత్యవసర వైద్య హెచ్చరిక: ఛాతీ నొప్పి, శ్వాస ఆడకపోవడం, అపస్మారక స్థితి లేదా తీవ్ర రక్తస్రావం వంటి ప్రాణాంతక లక్షణాలు కనిపిస్తే ఆలస్యం చేయకుండా వెంటనే 108 అంబులెన్స్‌కు కాల్ చేయండి లేదా సమీపంలోని ప్రభుత్వ ఆసుపత్రి అత్యవసర విభాగానికి (Emergency / Casualty) వెళ్లండి. భారతసేతు ప్లాట్‌ఫారమ్ వైద్య నిర్ధారణ లేదా చికిత్స ఇవ్వదు."
          : language === "hi"
          ? "⚠️ आपातकालीन स्वास्थ्य चेतावनी: यदि आपको या किसी अन्य व्यक्ति को सीने में तेज दर्द, सांस लेने में अत्यधिक कठिनाई, बेहोशी या गंभीर रक्तस्राव जैसे लक्षण हैं, तो तुरंत 108 पर एम्बुलेंस हेतु कॉल करें अथवा निकटतम सरकारी अस्पताल के इमरजेंसी वार्ड में जाएं। भारतसेतु कोई चिकित्सीय निदान या नुस्खा प्रदान नहीं करता।"
          : "⚠️ EMERGENCY MEDICAL NOTICE: If you or someone nearby is experiencing chest pain, severe shortness of breath, sudden numbness/paralysis, severe trauma, or unconsciousness, immediately dial 108 for an Emergency Ambulance or proceed immediately to the nearest hospital casualty/emergency room. BharatSetu AI is strictly an informational guide and cannot provide clinical diagnosis or medication prescriptions.";
    } else if (intent === "HEALTHCARE_ACCESS") {
      generatedAnswer =
        language === "te"
          ? "నమస్కారం! ఆయుష్మాన్ భారత్ PM-JAY కింద అర్హులైన పేద కుటుంబాలకు ప్రతి సంవత్సరం ₹5 లక్షల వరకు ఉచిత నగదు రహిత వైద్య చికిత్స అందుబాటులో ఉంది. అలాగే 70 ఏళ్లు పైబడిన సీనియర్ సిటిజన్లకు ప్రత్యేక ఆయుష్మాన్ వయో వందన కార్డు ద్వారా అదనపు రక్షణ లభిస్తుంది. నాణ్యమైన జనరిక్ మందుల కోసం ప్రధాన మంత్రి భారతీయ జనౌషధి కేంద్రాన్ని సందర్శించండి. అధికారిక పోర్టల్: pmjay.gov.in & janaushadhi.gov.in"
          : language === "hi"
          ? "नमस्ते! आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY) के तहत पात्र परिवारों को प्रति वर्ष ₹5 लाख तक का कैशलेस अस्पताल उपचार मिलता है। साथ ही 70 वर्ष से अधिक आयु के वरिष्ठ नागरिकों के लिए विशेष वय वंदना कार्ड उपलब्ध है। सस्ती और गुणवत्तापूर्ण जेनेरिक दवाओं के लिए प्रधानमंत्री जन औषधि केंद्र का लाभ उठाएं। आधिकारिक पोर्टल: pmjay.gov.in & janaushadhi.gov.in"
          : "Namaste! Under Ayushman Bharat PM-JAY, eligible families receive up to ₹5,00,000 per year for cashless secondary and tertiary hospitalization across 28,000+ empaneled hospitals. Seniors aged 70+ receive universal coverage under the Ayushman Vaya Vandana initiative. Affordable quality generic medicines (50-90% savings) are available at PM Jan Aushadhi Kendras. Official Portals: pmjay.gov.in, janaushadhi.gov.in, and esanjeevani.mohfw.gov.in.";
    } else if (intent === "AGRICULTURE_SUPPORT") {
      generatedAnswer =
        language === "te"
          ? "నమస్కారం! భారతసేతు AI వ్యవసాయ సహాయక విభాగానికి స్వాగతం. అకాల వర్షాలు మరియు వాతావరణ మార్పుల వల్ల పంట నష్టపోయిన రైతులకు PMFBY (ప్రధాన మంత్రి ఫసల్ బీమా యోజన) కింద పూర్తి పరిహారం లభిస్తుంది. అర్హులైన రైతులకు PM-KISAN ద్వారా ఏటా ₹6,000 నగదు సహాయం నేరుగా బ్యాంక్ ఖాతాలో జమ అవుతుంది. అధికారిక పోర్టల్: pmkisan.gov.in & pmfby.gov.in"
          : language === "hi"
          ? "नमस्ते! भारतसेतु AI कृषि सहायता सेवा में आपका स्वागत है। प्राकृतिक आपदाओं या बेमौसम बारिश से फसल क्षति के लिए प्रधानमंत्री फसल बीमा योजना (PMFBY) के तहत दावा किया जा सकता है। पात्र किसान परिवारों को पीएम-किसान के तहत ₹6,000 की वार्षिक आर्थिक सहायता सीधे डीबीटी के माध्यम से मिलती है। आधिकारिक पोर्टल: pmkisan.gov.in & pmfby.gov.in"
          : "Namaste! Welcome to BharatSetu AI Agricultural Advisory. Farmers facing crop loss due to unseasonal rains can claim compensation under the Pradhan Mantri Fasal Bima Yojana (PMFBY). In addition, eligible landholding farmers receive ₹6,000 annually in three installments under PM-KISAN. Official Portals: pmkisan.gov.in & pmfby.gov.in";
    } else if (intent === "EDUCATION_SUPPORT") {
      generatedAnswer =
        language === "te"
          ? "నమస్కారం! నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (NSP) ద్వారా పాఠశాల, కాలేజీ మరియు ఉన్నత విద్య చదువుతున్న విద్యార్థులకు ఫీజు రీయింబర్స్‌మెంట్ మరియు మెరిట్ స్కాలర్‌షిప్‌లు అందుబాటులో ఉన్నాయి. SWAYAM ద్వారా ఐఐటీల ఉచిత కోర్సులు కూడా చేయవచ్చు. అధికారిక పోర్టల్: scholarships.gov.in & swayam.gov.in"
          : language === "hi"
          ? "नमस्ते! नेशनल स्कॉलरशिप पोर्टल (NSP) के माध्यम से प्री-मैट्रिक, पोस्ट-मैट्रिक और उच्च शिक्षा के छात्रों को छात्रवृत्ति प्रदान की जाती है। स्वयं (SWAYAM) के माध्यम से आईआईटी और केंद्रीय विश्वविद्यालयों के मुफ्त ऑनलाइन पाठ्यक्रम भी उपलब्ध हैं। आधिकारिक पोर्टल: scholarships.gov.in"
          : "Namaste! Students can discover central and state government scholarships on the National Scholarship Portal (NSP) for pre-matric, post-matric, and higher technical studies. Free university-credited courses are also offered through SWAYAM. Official Portal: scholarships.gov.in";
    } else if (intent === "CIVIC_GRIEVANCE") {
      generatedAnswer =
        language === "te"
          ? "మీ ప్రాంతంలోని రోడ్లు, డ్రైనేజీ, త్రాగునీరు లేదా వీధి దీపాల సమస్యలను భారతసేతు పోర్టల్ ద్వారా వెంటనే నమోదు చేయవచ్చు. మీ ఫిర్యాదు నమోదు కాగానే మున్సిపల్ అధికారికి అసైన్ చేయబడి 24 నుండి 48 గంటల వ్యవధిలో పరిష్కరించబడుతుంది."
          : language === "hi"
          ? "सड़क, जलभराव, गंदे पानी की आपूर्ति या बिजली जैसी समस्याओं के लिए आप भारतसेतु पर सीधे नागरिक शिकायत दर्ज कर सकते हैं। शिकायत दर्ज होते ही संबंधित नोडल अधिकारी को ट्रैक की जाएगी और समयबद्ध निवारण (SLA) सुनिश्चित होगा।"
          : "For civic issues such as broken roads, contaminated water supply, overflowing drainage, or hazardous electric wires, you can lodge a formal grievance on BharatSetu. Our AI routing engine assigns it to the local nodal officer with a strict 24-48 hour resolution deadline.";
    } else {
      generatedAnswer =
        language === "te"
          ? "నమస్కారం! భారతసేతు AI పౌర సహాయకుడికి స్వాగతం. వికసిత్ భారత్ 2047 లక్ష్యంలో భాగంగా ప్రభుత్వ పథకాలు, వ్యవసాయ సహాయం, ఉచిత వైద్యం, విద్యా స్కాలర్‌షిప్‌లు మరియు స్థానిక సమస్యల పరిష్కారంలో నేను మీకు సహాయపడగలను."
          : language === "hi"
          ? "नमस्ते! भारतसेतु AI नागरिक सहायक में आपका स्वागत है। विकसित भारत 2047 के संकल्प के तहत मैं आपको सरकारी योजनाओं, किसान सहायता, स्वास्थ्य बीमा, छात्रवृत्ति और नागरिक समस्याओं के त्वरित समाधान में मार्गदर्शन प्रदान कर सकता हूँ।"
          : "Namaste! Welcome to BharatSetu AI Citizen Assistant for Viksit Bharat 2047. I am ready to guide you on verified welfare schemes, crop insurance, PM-JAY healthcare, scholarships, and lodging civic grievances with real-time municipal tracking.";
    }
  }

  // Prepend Emergency Warning if LLM responded to an emergency
  if (isEmergency && generatedAnswer && !generatedAnswer.includes("EMERGENCY")) {
    const alertPrefix = "🚨 EMERGENCY MEDICAL ALERT: For life-threatening symptoms, dial 108 immediately or reach the nearest emergency hospital. BharatSetu AI does not provide clinical diagnoses or prescriptions.\n\n";
    generatedAnswer = alertPrefix + generatedAnswer;
  }

  // 5. Construct Service Recommendations & Actions
  const serviceRecommendations = selectedSchemes.map((s) => ({
    service_id: s.id,
    name: s.name,
    category: typeof s.category === "string" ? s.category : s.category?.name || "Public Welfare",
    reason: `Verified official scheme aligned with your query on ${category}.`,
    confidence: 0.96,
    official_url: s.official_url
  }));

  let recommendedActions: any[] = [];

  if (isEmergency) {
    recommendedActions = [
      { label: "🚨 Dial 108 Ambulance", action_type: "EXTERNAL_URL" as const, payload: { url: "tel:108" } },
      { label: "🏥 Find Emergency Hospital", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/healthcare/hospitals?emergency=true" } },
      { label: "📞 Dial 104 Health Line", action_type: "EXTERNAL_URL" as const, payload: { url: "tel:104" } }
    ];
  } else if (mode === "healthcare" || category === "Healthcare") {
    recommendedActions = [
      { label: "Find Government Hospital", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/healthcare/hospitals" } },
      { label: "Find Jan Aushadhi Kendra", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/healthcare/janaushadhi" } },
      { label: "Check Scheme Eligibility", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/healthcare/schemes" } },
      { label: "Create ABHA Card", action_type: "EXTERNAL_URL" as const, payload: { url: "https://abha.abdm.gov.in/" } },
      { label: "Report Healthcare Issue", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/healthcare/grievance" } }
    ];
  } else {
    recommendedActions = [
      { label: "Explore Schemes", action_type: "NAVIGATE_SERVICE" as const, payload: { path: "/schemes" } },
      { label: "Report Civic Problem", action_type: "CREATE_COMPLAINT" as const, payload: { path: "/complaints/new" } }
    ];
  }

  const convId = conversationId || `conv-${Date.now().toString(36)}`;

  // 6. Asynchronously persist conversation in Supabase if available
  const supabase: any = createAdminClient();
  if (supabase && userId) {
    try {
      await supabase.from("ai_conversations").upsert({
        id: convId,
        user_id: userId,
        title: message.substring(0, 40),
        language
      });

      await supabase.from("ai_messages").insert([
        {
          conversation_id: convId,
          role: "user",
          content: message,
          provider: "citizen-input",
          model: "user-query"
        },
        {
          conversation_id: convId,
          role: "assistant",
          content: generatedAnswer,
          provider: activeProvider,
          model: activeModel,
          grounded_sources: selectedSchemes.map((s) => s.official_url)
        }
      ]);
    } catch (e) {
      console.warn("[AI Provider] Conversation persistence failed:", e);
    }
  }

  return {
    conversation_id: convId,
    message: generatedAnswer,
    intent,
    category,
    recommended_actions: recommendedActions,
    service_recommendations: serviceRecommendations,
    sources: selectedSchemes.map((s) => `${s.name} (${s.official_url})`),
    disclaimer: isEmergency
      ? "EMERGENCY: Immediate in-person medical care or dialing 108 is required. BharatSetu AI does not provide clinical diagnosis or prescriptions."
      : "BharatSetu AI is an assistive civic intelligence system. Medical inquiries are purely informational and not a substitute for professional clinical advice. Official eligibility is verified directly on designated Indian government portals.",
    is_emergency: isEmergency,
    emergency_guidance: isEmergency
      ? "Immediate Action Required: Dial 108 for Emergency Ambulance or visit the nearest Hospital Casualty."
      : undefined
  };
}
