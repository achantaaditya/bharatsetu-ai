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

    // Dashboard
    dash_title: "Citizen Dashboard",
    dash_welcome: "Namaste",
    dash_my_grievances: "My Grievances",
    dash_active_progress: "Active In Progress",
    dash_resolved_tickets: "Resolved Tickets",
    dash_saved_schemes: "Saved Schemes",
    dash_total_reported: "Total reported tickets",
    dash_currently_resolving: "Currently being resolved",
    dash_remediation_verified: "Remediation verified",
    dash_bookmarked_ref: "Bookmarked for reference",
    dash_status_breakdown: "Grievance Status Breakdown",
    dash_top_categories: "Top Grievance Categories",
    dash_recent_grievances: "Recent Reported Grievances",
    dash_no_grievances_title: "No grievances yet",
    dash_no_grievances_desc: "Report a civic issue to start tracking your requests.",
    dash_no_schemes_title: "No saved schemes yet",
    dash_no_schemes_desc: "Bookmark government welfare programs for quick reference.",
    dash_ai_recommendations: "AI Tailored Scheme Recommendations",

    // Sustainability
    sustain_title: "Sustainability & Environmental Welfare",
    sustain_subtitle: "Clean Energy, Solar Energy, Waste Management, Water Conservation & Climate Action",
    sustain_clean_energy: "Clean Energy",
    sustain_solar: "Solar Energy",
    sustain_waste: "Waste Management",
    sustain_water: "Water Conservation",
    sustain_mobility: "Clean Mobility",
    sustain_climate: "Climate Action",
    sustain_surya_ghar: "PM Surya Ghar: Muft Bijli Yojana",
    sustain_surya_desc: "Up to ₹78,000 subsidy for residential solar rooftop installations up to 3kW.",

    // Financial Inclusion
    fin_title: "Financial Inclusion & Direct Benefit Portal",
    fin_subtitle: "Banking Access, Credit Support, Pensions, Insurance & MSME Entrepreneurship",
    fin_direct_benefit: "Direct Benefit & Credit Programs",
    fin_banking: "Banking Access",
    fin_digital: "Digital Payments",
    fin_literacy: "Financial Literacy",
    fin_insurance: "Insurance & Security",
    fin_pension: "Pension & Social Security",
    fin_tool_title: "Financial Eligibility & Planning Calculators",
    fin_tool_disclaimer: "Informational tool only. Not financial advice.",

    // Schemes & Details
    scheme_eligibility: "Eligibility Criteria",
    scheme_benefits: "Benefits & Subsidies",
    scheme_documents: "Required Documents",
    scheme_process: "Application Procedure",
    scheme_official_source: "Official Source",
    scheme_last_verified: "Last Verified",
    scheme_save: "Save Scheme",
    scheme_saved: "Scheme Saved",
    scheme_share: "Share Scheme",
    scheme_back: "Back to Schemes",
    scheme_search_placeholder: "Search schemes by keyword, benefit, or department...",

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

    // Dashboard
    dash_title: "नागरिक डैशबोर्ड",
    dash_welcome: "नमस्ते",
    dash_my_grievances: "मेरी शिकायतें",
    dash_active_progress: "सक्रिय (प्रगति में)",
    dash_resolved_tickets: "समाधान किए गए टिकट",
    dash_saved_schemes: "सहेजी गई योजनाएं",
    dash_total_reported: "कुल दर्ज शिकायतें",
    dash_currently_resolving: "वर्तमान में समाधान अधीन",
    dash_remediation_verified: "सत्यापित समाधान",
    dash_bookmarked_ref: "सहेजी गई संदर्भ योजनाएं",
    dash_status_breakdown: "शिकायत स्थिति विवरण",
    dash_top_categories: "प्रमुख शिकायत श्रेणियां",
    dash_recent_grievances: "हाल ही में दर्ज शिकायतें",
    dash_no_grievances_title: "अभी तक कोई शिकायत नहीं",
    dash_no_grievances_desc: "अपनी शिकायतों को ट्रैक करने के लिए नागरिक समस्या दर्ज करें।",
    dash_no_schemes_title: "कोई सहेजी गई योजना नहीं",
    dash_no_schemes_desc: "त्वरित संदर्भ के लिए सरकारी कल्याणकारी योजनाओं को सहेजें।",
    dash_ai_recommendations: "AI द्वारा अनुशंसित योजनाएं",

    // Sustainability
    sustain_title: "स्थिरता एवं पर्यावरण कल्याण पोर्टल",
    sustain_subtitle: "स्वच्छ ऊर्जा, सौर ऊर्जा, अपशिष्ट प्रबंधन, जल संरक्षण एवं जलवायु कार्रवाई",
    sustain_clean_energy: "स्वच्छ ऊर्जा",
    sustain_solar: "सौर ऊर्जा",
    sustain_waste: "अपशिष्ट प्रबंधन",
    sustain_water: "जल संरक्षण",
    sustain_mobility: "स्वच्छ गतिशीलता",
    sustain_climate: "जलवायु कार्रवाई",
    sustain_surya_ghar: "पीएम सूर्य घर: मुफ्त बिजली योजना",
    sustain_surya_desc: "3kW तक के आवासीय सोलर रूफटॉप के लिए ₹78,000 तक की सब्सिडी।",

    // Financial Inclusion
    fin_title: "वित्तीय समावेशन एवं प्रत्यक्ष लाभ पोर्टल",
    fin_subtitle: "बैंकिंग पहुंच, ऋण सहायता, पेंशन, बीमा एवं एमएसएमई उद्यमिता",
    fin_direct_benefit: "प्रत्यक्ष लाभ एवं ऋण कार्यक्रम",
    fin_banking: "बैंकिंग पहुंच",
    fin_digital: "डिजिटल भुगतान",
    fin_literacy: "वित्तीय साक्षरता",
    fin_insurance: "बीमा एवं सुरक्षा",
    fin_pension: "पेंशन एवं सामाजिक सुरक्षा",
    fin_tool_title: "वित्तीय पात्रता एवं योजना कैलकुलेटर",
    fin_tool_disclaimer: "केवल सूचनात्मक उपकरण। वित्तीय सलाह नहीं।",

    // Schemes & Details
    scheme_eligibility: "पात्रता मानदंड",
    scheme_benefits: "लाभ एवं सब्सिडी",
    scheme_documents: "आवश्यक दस्तावेज",
    scheme_process: "आवेदन प्रक्रिया",
    scheme_official_source: "आधिकारिक स्रोत",
    scheme_last_verified: "अंतिम सत्यापन",
    scheme_save: "योजना सहेजें",
    scheme_saved: "योजना सहेजी गई",
    scheme_share: "साझा करें",
    scheme_back: "योजनाओं पर वापस जाएं",
    scheme_search_placeholder: "कीवर्ड, लाभ या विभाग द्वारा योजनाएं खोजें...",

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

    // Dashboard
    dash_title: "పౌర డాష్‌బోర్డ్",
    dash_welcome: "నమస్తే",
    dash_my_grievances: "నా ఫిర్యాదులు",
    dash_active_progress: "పురోగతిలో ఉన్నవి",
    dash_resolved_tickets: "పరిష్కరించిన టికెట్లు",
    dash_saved_schemes: "సేవ్ చేసిన పథకాలు",
    dash_total_reported: "మొత్తం నమోదైన ఫిర్యాదులు",
    dash_currently_resolving: "ప్రస్తుతం పరిశీలనలో ఉన్నవి",
    dash_remediation_verified: "పరిష్కారం ధృవీకరించబడింది",
    dash_bookmarked_ref: "సేవ్ చేసిన పథకాలు",
    dash_status_breakdown: "ఫిర్యాదుల స్థితి వర్గీకరణ",
    dash_top_categories: "ముఖ్యమైన ఫిర్యాదు వర్గాలు",
    dash_recent_grievances: "ఇటీవలి ఫిర్యాదులు",
    dash_no_grievances_title: "ఇంకా ఫిర్యాదులు లేవు",
    dash_no_grievances_desc: "మీ సమస్యలను ట్రాక్ చేయడానికి పౌర ఫిర్యాదును నమోదు చేయండి.",
    dash_no_schemes_title: "సేవ్ చేసిన పథకాలు లేవు",
    dash_no_schemes_desc: "త్వరిత పరిశీలన కోసం ప్రభుత్వ సంక్షేమ పథకాలను సేవ్ చేయండి.",
    dash_ai_recommendations: "AI సూచించిన అనుకూల పథకాలు",

    // Sustainability
    sustain_title: "పర్యావరణం & సుస్థిరాభివృద్ధి పోర్టల్",
    sustain_subtitle: "స్వచ్ఛ ఇంధనం, సోలార్ ఎనర్జీ, వ్యర్థాల నిర్వహణ, జల సంరక్షణ & వాతావరణ పరిరక్షణ",
    sustain_clean_energy: "స్వచ్ఛ ఇంధనం",
    sustain_solar: "సోలార్ ఎనర్జీ",
    sustain_waste: "వ్యర్థాల నిర్వహణ",
    sustain_water: "జల సంరక్షణ",
    sustain_mobility: "ఈ-రవాణా",
    sustain_climate: "వాతావరణ పరిరక్షణ",
    sustain_surya_ghar: "పీఎం సూర్య ఘర్: ఉచిత విద్యుత్ పథకం",
    sustain_surya_desc: "3kW వరకు గృహ సోలార్ రూఫ్‌టాప్‌కు ₹78,000 వరకు రాయితీ.",

    // Financial Inclusion
    fin_title: "ఆర్థిక సేవలు & ప్రత్యక్ష లబ్ధి పోర్టల్",
    fin_subtitle: "బ్యాంకింగ్ సేవలు, రుణాలు, పెన్షన్లు, భీమా & చిన్న పరిశ్రమల ప్రోత్సాహం",
    fin_direct_benefit: "ప్రత్యక్ష లబ్ధి & రుణ పథకాలు",
    fin_banking: "బ్యాంకింగ్ సేవలు",
    fin_digital: "డిజిటల్ చెల్లింపులు",
    fin_literacy: "ఆర్థిక అవగాహన",
    fin_insurance: "భీమా & రక్షణ",
    fin_pension: "పెన్షన్ & సామాజిక భద్రత",
    fin_tool_title: "ఆర్థిక అర్హత & ప్రణాళిక క్యాలిక్యులేటర్లు",
    fin_tool_disclaimer: "కేవలం సమాచార ప్రయోజనాల కోసం మాత్రమే. ఆర్థిక సలహా కాదు.",

    // Schemes & Details
    scheme_eligibility: "అర్హత నిబంధనలు",
    scheme_benefits: "ప్రయోజనాలు & రాయితీలు",
    scheme_documents: "కావలసిన పత్రాలు",
    scheme_process: "దరఖాస్తు విధానం",
    scheme_official_source: "అధికారిక మూలం",
    scheme_last_verified: "చివరిగా సరిచూసిన తేదీ",
    scheme_save: "పథకాన్ని సేవ్ చేయండి",
    scheme_saved: "సేవ్ చేయబడింది",
    scheme_share: "షేర్ చేయండి",
    scheme_back: "పథకాలకు తిరిగి వెళ్లండి",
    scheme_search_placeholder: "పథకం పేరు, లబ్ధి లేదా శాఖ ద్వారా శోధించండి...",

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
    notification_email: "ఈమెయిల్ నోటిఫికేషన్లు",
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
