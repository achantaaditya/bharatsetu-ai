"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type SupportedLanguage = "en" | "hi" | "te";

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

const translations: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Brand & Vision
    app_name: "BharatSetu AI",
    tagline: "Technology that connects every citizen to a better India.",
    viksit_bharat_badge: "Viksit Bharat 2047 Innovation",
    disclaimer_banner: "Innovation prototype for Viksit Bharat 2047. Verify official eligibility with concerned authorities.",
    
    // Navigation
    nav_home: "Home",
    nav_dashboard: "Dashboard",
    nav_assistant: "AI Assistant",
    nav_services: "Services & Schemes",
    nav_complaints: "Complaints",
    nav_education: "Education",
    nav_agriculture: "Agriculture",
    nav_healthcare: "Healthcare",
    nav_finance: "Financial Inclusion",
    nav_sustainability: "Sustainability",
    nav_notifications: "Notifications",
    nav_profile: "Profile",
    nav_officer: "Officer Console",
    nav_admin: "Admin Console",
    nav_impact: "Impact Metrics",
    nav_innovation: "Innovation",
    nav_login: "Sign In",
    nav_register: "Register",
    nav_logout: "Sign Out",
    
    // Actions & Buttons
    btn_ask_ai: "Ask AI Assistant",
    btn_report_issue: "Report Civic Issue",
    btn_explore_services: "Explore Services",
    btn_track_complaint: "Track Grievance",
    btn_view_details: "View Details",
    btn_submit: "Submit",
    btn_save: "Save",
    btn_filter: "Filter",
    btn_search: "Search",
    btn_close: "Close",
    btn_reopen: "Reopen Grievance",
    btn_verify_official: "Verify on Official Source",
    
    // Statuses
    status_submitted: "Submitted",
    status_acknowledged: "Acknowledged",
    status_assigned: "Officer Assigned",
    status_in_progress: "In Progress",
    status_waiting: "Waiting For Information",
    status_resolved: "Resolved",
    status_closed: "Closed",
    status_reopened: "Reopened",

    // Priorities
    priority_low: "Low",
    priority_medium: "Medium",
    priority_high: "High",
    priority_critical: "Critical",

    // AI Assistant
    ai_welcome_title: "How can BharatSetu assist you today?",
    ai_welcome_desc: "Ask in English, Hindi, or Telugu about public schemes, scholarships, farming aid, healthcare, or reporting local civic issues.",
    ai_input_placeholder: "Type your query or describe an issue in any language...",
    ai_prompt_edu: "What government services can help me if I am a student?",
    ai_prompt_agri: "I am a farmer and my crop is damaged by rainfall",
    ai_prompt_road: "How can I report a damaged road in my locality?",
    ai_prompt_track: "How do I track my active complaint?",
    ai_disclaimer: "BharatSetu AI provides informational assistance. Verify official eligibility and application requirements through the relevant official authority.",
    
    // Notifications
    notification_enable_title: "Stay Updated",
    notification_enable_desc: "Get real-time updates about your complaints, applications and important services.",
    notification_enable_btn: "Enable Notifications",
    notification_not_now: "Not Now",
    notification_settings: "Notification Settings",
    notification_push: "Push Notifications",
    notification_email: "Email Notifications",
    notification_sms: "SMS Notifications",
    notification_complaint_updates: "Complaint Updates",
    notification_app_updates: "Application Updates",
    notification_health_updates: "Healthcare Updates",
    notification_service_alerts: "Service Alerts",
    notification_saved: "Preferences saved successfully",
    notification_unavailable: "Push notifications are currently unavailable. Please try again later."
  },
  hi: {
    // Brand & Vision
    app_name: "भारतसेतु AI",
    tagline: "हर नागरिक को बेहतर भारत से जोड़ने वाली तकनीक।",
    viksit_bharat_badge: "विकसित भारत 2047 नवाचार",
    disclaimer_banner: "विकसित भारत 2047 के लिए नवाचार प्रोटोटाइप। आधिकारिक पात्रता संबंधित प्राधिकारी से सत्यापित करें।",
    
    // Navigation
    nav_home: "होम",
    nav_dashboard: "डैशबोर्ड",
    nav_assistant: "AI सहायक",
    nav_services: "सेवाएं एवं योजनाएं",
    nav_complaints: "शिकायतें",
    nav_education: "शिक्षा",
    nav_agriculture: "कृषि सहायता",
    nav_healthcare: "स्वास्थ्य सेवा",
    nav_finance: "वित्तीय समावेशन",
    nav_sustainability: "पर्यावरण एवं स्थिरता",
    nav_notifications: "सूचनाएं",
    nav_profile: "प्रोफ़ाइल",
    nav_officer: "अधिकारी कंसोल",
    nav_admin: "व्यवस्थापक कंसोल",
    nav_impact: "प्रभाव मेट्रिक्स",
    nav_innovation: "नवाचार स्तंभ",
    nav_login: "लॉग इन करें",
    nav_register: "पंजीकरण",
    nav_logout: "लॉग आउट",
    
    // Actions & Buttons
    btn_ask_ai: "AI से पूछें",
    btn_report_issue: "समस्या दर्ज करें",
    btn_explore_services: "सेवाएं देखें",
    btn_track_complaint: "शिकायत ट्रैक करें",
    btn_view_details: "विवरण देखें",
    btn_submit: "जमा करें",
    btn_save: "सहेजें",
    btn_filter: "फ़िल्टर",
    btn_search: "खोजें",
    btn_close: "बंद करें",
    btn_reopen: "शिकायत पुनः खोलें",
    btn_verify_official: "आधिकारिक स्रोत पर सत्यापित करें",
    
    // Statuses
    status_submitted: "दर्ज की गई",
    status_acknowledged: "स्वीकृत",
    status_assigned: "अधिकारी नियुक्त",
    status_in_progress: "प्रगति में",
    status_waiting: "जानकारी की प्रतीक्षा",
    status_resolved: "समाधान हुआ",
    status_closed: "सत्यापित एवं बंद",
    status_reopened: "पुनः खोली गई",

    // Priorities
    priority_low: "सामान्य",
    priority_medium: "मध्यम",
    priority_high: "उच्च",
    priority_critical: "अति-गंभीर",

    // AI Assistant
    ai_welcome_title: "भारतसेतु आज आपकी किस प्रकार सहायता कर सकता है?",
    ai_welcome_desc: "सरकारी योजनाओं, छात्रवृत्ति, कृषि सहायता, अस्पताल बीमा या स्थानीय समस्याओं की रिपोर्ट के बारे में हिंदी, अंग्रेजी या तेलुगु में पूछें।",
    ai_input_placeholder: "अपना प्रश्न लिखें या समस्या का वर्णन करें...",
    ai_prompt_edu: "यदि मैं एक छात्र हूँ तो कौन सी सरकारी सेवाएं मुझे मदद कर सकती हैं?",
    ai_prompt_agri: "मैं एक किसान हूँ और अप्रत्याशित बारिश से मेरी फसल नष्ट हो गई है।",
    ai_prompt_road: "मैं अपने क्षेत्र की टूटी सड़क की शिकायत कैसे दर्ज करूँ?",
    ai_prompt_track: "मैं अपनी सक्रिय शिकायत की प्रगति कैसे देखूँ?",
    ai_disclaimer: "भारतसेतु AI केवल सूचनात्मक सहायता प्रदान करता है। आधिकारिक पात्रता संबंधित विभाग से सत्यापित करें।",
    
    // Notifications
    notification_enable_title: "अपडेट रहें",
    notification_enable_desc: "अपनी शिकायतों, आवेदनों और महत्वपूर्ण सेवाओं के बारे में वास्तविक समय अपडेट प्राप्त करें।",
    notification_enable_btn: "सूचनाएं सक्षम करें",
    notification_not_now: "अभी नहीं",
    notification_settings: "सूचना सेटिंग",
    notification_push: "पुश सूचनाएं",
    notification_email: "ईमेल सूचनाएं",
    notification_sms: "एसएमएस सूचनाएं",
    notification_complaint_updates: "शिकायत अपडेट",
    notification_app_updates: "आवेदन अपडेट",
    notification_health_updates: "स्वास्थ्य अपडेट",
    notification_service_alerts: "सेवा अलर्ट",
    notification_saved: "प्राथमिकताएं सफलतापूर्वक सहेजी गईं",
    notification_unavailable: "पुश सूचनाएं वर्तमान में उपलब्ध नहीं हैं। कृपया बाद में पुनः प्रयास करें।"
  },
  te: {
    // Brand & Vision
    app_name: "భారతసేతు AI",
    tagline: "ప్రతి పౌరుడిని మెరుగైన భారతదేశానికి అనుసంధానించే సాంకేతికత.",
    viksit_bharat_badge: "వికసిత్ భారత్ 2047 ఇన్నోవేషన్",
    disclaimer_banner: "వికసిత్ భారత్ 2047 నమూనా ప్రాజెక్ట్. అధికారిక అర్హత వివరాలు సంబంధిత అధికారుల నుండి ధృవీకరించుకోండి.",
    
    // Navigation
    nav_home: "హోమ్",
    nav_dashboard: "డాష్‌బోర్డ్",
    nav_assistant: "AI అసిస్టెంట్",
    nav_services: "సేవలు & పథకాలు",
    nav_complaints: "ఫిర్యాదులు",
    nav_education: "విద్య",
    nav_agriculture: "వ్యవసాయం",
    nav_healthcare: "ఆరోగ్య సంరక్షణ",
    nav_finance: "ఆర్థిక సేవలు",
    nav_sustainability: "పర్యావరణం",
    nav_notifications: "నోటిఫికేషన్లు",
    nav_profile: "ప్రొఫైల్",
    nav_officer: "అధికారి విభాగం",
    nav_admin: "నిర్వాహక కన్సోల్",
    nav_impact: "ప్రజా ప్రభావం",
    nav_innovation: "ఆవిష్కరణలు",
    nav_login: "లాగిన్",
    nav_register: "రిజిస్టర్",
    nav_logout: "లాగౌట్",
    
    // Actions & Buttons
    btn_ask_ai: "AI ని అడగండి",
    btn_report_issue: "సమస్యను నివేదించండి",
    btn_explore_services: "పథకాలను చూడండి",
    btn_track_complaint: "పురోగతిని ట్రాక్ చేయండి",
    btn_view_details: "వివరాలు",
    btn_submit: "సమర్పించు",
    btn_save: "సేవ్ చేయండి",
    btn_filter: "ఫిల్టర్",
    btn_search: "శోధించండి",
    btn_close: "ముగించండి",
    btn_reopen: "తిరిగి తెరవండి",
    btn_verify_official: "అధికారిక మూలంలో ధృవీకరించండి",
    
    // Statuses
    status_submitted: "సమర్పించబడింది",
    status_acknowledged: "స్వీకరించబడింది",
    status_assigned: "అధికారి కేటాయించబడ్డారు",
    status_in_progress: "పురోగతిలో ఉంది",
    status_waiting: "సమాచారం కోసం నిరీక్షణ",
    status_resolved: "పరిష్కరించబడింది",
    status_closed: "పూర్తయి మూసివేయబడింది",
    status_reopened: "పునఃపరిశీలన",

    // Priorities
    priority_low: "సాధారణం",
    priority_medium: "మధ్యస్థం",
    priority_high: "అధికం",
    priority_critical: "అత్యవసరం",

    // AI Assistant
    ai_welcome_title: "భారతసేతు AI నేడు మీకు ఎలా సహాయం చేయగలదు?",
    ai_welcome_desc: "ప్రభుత్వ పథకాలు, స్కాలర్‌షిప్‌లు, పంట నష్టం సాయం లేదా పౌర సమస్యల పరిష్కారం కోసం తెలుగు, ఇంగ్లీష్ లేదా హిందీలో అడగండి.",
    ai_input_placeholder: "మీ సందేహాన్ని ఇక్కడ రాయండి లేదా మాట్లాడండి...",
    ai_prompt_edu: "నేను విద్యార్థిని అయితే నాకు ఏ ప్రభుత్వ పథకాలు ఉపయోగపడతాయి?",
    ai_prompt_agri: "నేను రైతును, అకాల వర్షాల వల్ల నా పంట దెబ్బతింది సాయం ఎలా?",
    ai_prompt_road: "మా వీధిలో పాడైన రహదారిని ఎలా ఫిర్యాదు చేయాలి?",
    ai_prompt_track: "నా ఫిర్యాదు పురోగతిని ఎలా ట్రాక్ చేయాలి?",
    ai_disclaimer: "భారతసేతు AI కేవలం సమాచార సహాయాన్ని మాత్రమే అందిస్తుంది. అర్హతలను అధికారికంగా సరిచూసుకోండి.",
    
    // Notifications
    notification_enable_title: "అప్డేట్లు పొందండి",
    notification_enable_desc: "మీ ఫిర్యాదులు, దరఖాస్తులు మరియు ముఖ్యమైన సేవల గురించి నిజ-సమయ నవీకరణలు పొందండి.",
    notification_enable_btn: "నోటిఫికేషన్లు ఆన్ చేయండి",
    notification_not_now: "ఇప్పుడు కాదు",
    notification_settings: "నోటిఫికేషన్ సెట్టింగ్లు",
    notification_push: "పుష్ నోటిఫికేషన్లు",
    notification_email: "ఇమెయిల్ నోటిఫికేషన్లు",
    notification_sms: "SMS నోటిఫికేషన్లు",
    notification_complaint_updates: "ఫిర్యాదు నవీకరణలు",
    notification_app_updates: "దరఖాస్తు నవీకరణలు",
    notification_health_updates: "ఆరోగ్య నవీకరణలు",
    notification_service_alerts: "సేవా హెచ్చరికలు",
    notification_saved: "ప్రాధాన్యతలు విజయవంతంగా సేవ్ చేయబడ్డాయి",
    notification_unavailable: "పుష్ నోటిఫికేషన్లు ప్రస్తుతం అందుబాటులో లేవు. దయచేసి తర్వాత మళ్ళీ ప్రయత్నించండి."
  }
};

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string) => key
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>("en");

  useEffect(() => {
    const saved = localStorage.getItem("bharatsetu_lang") as SupportedLanguage;
    if (saved && (saved === "en" || saved === "hi" || saved === "te")) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem("bharatsetu_lang", lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
