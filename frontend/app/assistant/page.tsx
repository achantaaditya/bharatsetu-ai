"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Bot,
  User as UserIcon,
  Plus,
  ArrowRight,
  ExternalLink,
  FileQuestion,
  Volume2,
  VolumeX,
  Languages,
  HeartPulse,
  Ambulance,
  Phone,
  Hospital,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage, SupportedLanguage } from "@/lib/language-context";
import { api } from "@/lib/api";
import { AIChatResponse, ServiceRecommendationItem } from "@/types";
import { Sidebar } from "@/components/Sidebar";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  intent?: string;
  category?: string;
  recommendedActions?: any[];
  serviceRecommendations?: ServiceRecommendationItem[];
  complaintPrompt?: any;
  sources?: string[];
  isEmergency?: boolean;
  emergencyGuidance?: string;
  createdAt: Date;
}

function AssistantContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams?.get("mode") === "healthcare" ? "healthcare" : "general";

  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [assistantMode, setAssistantMode] = useState<"general" | "healthcare">(initialMode);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync mode if query param changes
  useEffect(() => {
    const qMode = searchParams?.get("mode");
    if (qMode === "healthcare") {
      setAssistantMode("healthcare");
    }
  }, [searchParams]);

  // Load existing conversations if logged in
  useEffect(() => {
    if (user) {
      api.ai.getConversations().then(setConversations).catch(() => {});
    }
  }, [user]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Clean up any speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMessage: Message = {
      id: String(Date.now()),
      sender: "user",
      text: query,
      createdAt: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setLoading(true);

    try {
      const response: AIChatResponse = await api.ai.chat({
        conversation_id: conversationId || undefined,
        message: query,
        language: language,
        mode: assistantMode,
        user_context: {
          name: user?.full_name,
          district: user?.profile?.district,
          state: user?.profile?.state,
          is_farmer: user?.profile?.is_farmer,
          is_student: user?.profile?.is_student
        }
      });

      if (!conversationId && response.conversation_id) {
        setConversationId(response.conversation_id);
      }

      const botMessage: Message = {
        id: String(Date.now() + 1),
        sender: "assistant",
        text: response.message,
        intent: response.intent,
        category: response.category,
        recommendedActions: response.recommended_actions,
        serviceRecommendations: response.service_recommendations,
        complaintPrompt: response.complaint_prompt,
        sources: response.sources,
        isEmergency: response.is_emergency,
        emergencyGuidance: response.emergency_guidance,
        createdAt: new Date()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error("AI chat communication error:", err);
      const fallbackText =
        language === "te"
          ? "క్షమించండి, సర్వర్ కనెక్షన్ లో సమస్య ఏర్పడింది. దయచేసి మళ్లీ మీ సందేహాన్ని అడగండి."
          : language === "hi"
          ? "क्षमा करें, सर्वर कनेक्शन में क्षणिक समस्या आई है। कृपया पुनः प्रयास करें।"
          : "I apologize, but I encountered a momentary connection difficulty. Please try your inquiry again.";

      const errMessage: Message = {
        id: String(Date.now() + 1),
        sender: "assistant",
        text: fallbackText,
        createdAt: new Date()
      };
      setMessages((prev) => [...prev, errMessage]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setMessages([]);
    setConversationId(null);
  };

  // Text-To-Speech (TTS) for regional readout
  const handleToggleSpeak = (msgId: string, text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Simulated regional voice fallback
  const triggerVoiceSimulation = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      const voiceQuery =
        assistantMode === "healthcare"
          ? language === "te"
            ? "ఆయుష్మాన్ భారత్ కార్డ్ ఎలా పొందాలి?"
            : language === "hi"
            ? "आयुष्मान भारत कार्ड कैसे बनाएं?"
            : "How do I make an Ayushman Bharat PM-JAY card?"
          : language === "te"
          ? "నేను రైతును, అకాల వర్షాల వల్ల నా పంట దెబ్బతింది సాయం ఎలా?"
          : language === "hi"
          ? "मैं एक किसान हूँ और अप्रत्याशित बारिश से मेरी फसल नष्ट हो गई है।"
          : "I am a farmer and my crop is damaged because of unexpected rainfall.";
      setInputText(voiceQuery);
      handleSendMessage(voiceQuery);
    }, 2000);
  };

  // Speech Recognition with Web Speech API & graceful fallback
  const handleVoiceToggle = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsRecording(false);
      return;
    }

    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognitionRef.current = recognition;
          recognition.lang = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
          recognition.interimResults = false;
          recognition.maxAlternatives = 1;

          recognition.onstart = () => {
            setIsRecording(true);
          };

          recognition.onresult = (event: any) => {
            const transcript = event.results[0]?.[0]?.transcript;
            if (transcript) {
              setInputText(transcript);
              handleSendMessage(transcript);
            }
            setIsRecording(false);
          };

          recognition.onerror = () => {
            setIsRecording(false);
            triggerVoiceSimulation();
          };

          recognition.onend = () => {
            setIsRecording(false);
          };

          recognition.start();
          return;
        } catch (e) {
          triggerVoiceSimulation();
          return;
        }
      }
    }

    triggerVoiceSimulation();
  };

  const handleActionClick = (action: any) => {
    if (action.action_type === "NAVIGATE_SERVICE") {
      if (action.payload?.path) router.push(action.payload.path);
      else if (action.payload?.category) router.push(`/services?category=${action.payload.category.toLowerCase()}`);
    } else if (action.action_type === "CREATE_COMPLAINT") {
      router.push("/complaints/new");
    } else if (action.action_type === "EXTERNAL_URL") {
      if (action.payload?.url?.startsWith("tel:")) {
        window.location.href = action.payload.url;
      } else {
        window.open(action.payload.url, "_blank");
      }
    }
  };

  const languageOptions: { code: SupportedLanguage; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "hi", label: "हिन्दी" },
    { code: "te", label: "తెలుగు" }
  ];

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 flex flex-col h-[calc(100vh-65px)] overflow-hidden">
        {/* Assistant Header */}
        <div className="p-3.5 sm:p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-2xs gap-2">
          <div className="flex items-center space-x-3">
            <div
              className={`w-10 h-10 rounded-2xl text-white flex items-center justify-center shadow-xs shrink-0 ${
                assistantMode === "healthcare"
                  ? "bg-gradient-to-tr from-rose-600 to-red-600"
                  : "bg-gradient-to-tr from-bharat-blue to-bharat-royal"
              }`}
            >
              {assistantMode === "healthcare" ? (
                <HeartPulse className="w-5 h-5" />
              ) : (
                <Bot className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {assistantMode === "healthcare"
                    ? "AI Health Information Assistant"
                    : "BharatSetu AI Citizen Assistant"}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {assistantMode === "healthcare"
                  ? "Strictly non-diagnostic public health schemes, hospital guidance & ABHA support"
                  : "Context-aware guidance across public schemes, scholarships, and civic issue resolution"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {/* Mode Switcher */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
              <button
                onClick={() => setAssistantMode("general")}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  assistantMode === "general"
                    ? "bg-white text-bharat-navy shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Civic & Schemes
              </button>
              <button
                onClick={() => setAssistantMode("healthcare")}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center space-x-1 ${
                  assistantMode === "healthcare"
                    ? "bg-rose-600 text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <HeartPulse className="w-3 h-3" />
                <span>Health Mode</span>
              </button>
            </div>

            {/* Language Switcher */}
            <div className="hidden sm:flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
              {languageOptions.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => setLanguage(opt.code)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-all ${
                    language === opt.code
                      ? "bg-white text-bharat-blue shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                  title={`Switch language to ${opt.label}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              onClick={startNewChat}
              className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          </div>
        </div>

        {/* Chat Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            /* Welcome Empty State */
            <div className="max-w-2xl mx-auto my-auto pt-4 sm:pt-6 text-center">
              <div
                className={`w-14 h-14 rounded-3xl flex items-center justify-center mx-auto mb-4 border shadow-sm ${
                  assistantMode === "healthcare"
                    ? "bg-rose-50 text-rose-600 border-rose-200"
                    : "bg-blue-50 text-bharat-royal border-blue-200"
                }`}
              >
                {assistantMode === "healthcare" ? (
                  <HeartPulse className="w-7 h-7 text-rose-600" />
                ) : (
                  <Sparkles className="w-7 h-7 text-amber-500" />
                )}
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                {assistantMode === "healthcare"
                  ? "AI Health Information & Welfare Guide"
                  : t("ai_welcome_title")}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6 leading-relaxed">
                {assistantMode === "healthcare"
                  ? "Ask about Ayushman Bharat PM-JAY, ABHA registration, Janaushadhi generic medicines, and newborn vaccination schedules."
                  : t("ai_welcome_desc")}
              </p>

              {/* Healthcare Mode Medical Safety Warning */}
              {assistantMode === "healthcare" && (
                <div className="mb-6 p-3.5 bg-amber-50 border border-amber-300 rounded-2xl flex items-start space-x-2.5 text-left text-xs text-amber-900 shadow-2xs max-w-xl mx-auto">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed text-[11px]">
                    <strong>Statutory Notice:</strong> This assistant provides verified health scheme and facility information only. It <strong>never</strong> gives clinical diagnosis or prescriptions. For medical emergencies, call <strong>108</strong> immediately.
                  </p>
                </div>
              )}

              {/* Prompt Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {assistantMode === "healthcare" ? (
                  <>
                    <button
                      onClick={() => handleSendMessage("How do I make an ABHA card?")}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-rose-700">
                        ABHA Digital Health Card
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block">
                        “How do I make an ABHA card?”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage("Am I eligible for PM-JAY?")}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-rose-700">
                        Ayushman Bharat PM-JAY
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block">
                        “Am I eligible for PM-JAY?”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage("Where can I find cheap generic medicines?")}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-rose-700">
                        Generic Medicines at Jan Aushadhi
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block">
                        “Where can I find cheap generic medicines?”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage("What vaccines does my newborn need under Mission Indradhanush?")}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-rose-700">
                        Mission Indradhanush Vaccines
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block">
                        “What vaccines does my newborn need?”
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleSendMessage(t("ai_prompt_edu"))}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                        {language === "te" ? "విద్యార్థి అవకాశాలు" : language === "hi" ? "छात्र अवसर एवं योजनाएं" : "Student Opportunities"}
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block line-clamp-2">
                        “{t("ai_prompt_edu")}”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage(t("ai_prompt_agri"))}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                        {language === "te" ? "పంట నష్టం & వ్యవసాయ సాయం" : language === "hi" ? "फसल क्षति एवं कृषि सहायता" : "Crop Damage & Farming Aid"}
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block line-clamp-2">
                        “{t("ai_prompt_agri")}”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage(t("ai_prompt_road"))}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                        {language === "te" ? "స్థానిక సమస్య నివేదన" : language === "hi" ? "सड़क / जन समस्या दर्ज करें" : "Lodge Local Complaint"}
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block line-clamp-2">
                        “{t("ai_prompt_road")}”
                      </span>
                    </button>

                    <button
                      onClick={() => handleSendMessage(t("ai_prompt_track"))}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                    >
                      <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                        {language === "te" ? "ఫిర్యాదు పురోగతి ట్రాకింగ్" : language === "hi" ? "शिकायत स्थिति ट्रैकिंग" : "Complaint Status Tracking"}
                      </span>
                      <span className="text-slate-500 text-[11px] mt-0.5 block line-clamp-2">
                        “{t("ai_prompt_track")}”
                      </span>
                    </button>
                  </>
                )}
              </div>

              {/* Legal Disclaimer Pill */}
              <div className="mt-8 p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl text-[11px] text-amber-800 text-center max-w-lg mx-auto">
                <p>
                  <strong>Notice:</strong> {t("ai_disclaimer")}
                </p>
              </div>
            </div>
          ) : (
            /* Message Thread */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start space-x-3 ${m.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      m.sender === "user"
                        ? "bg-bharat-blue text-white font-bold text-xs"
                        : m.isEmergency
                        ? "bg-rose-600 text-white animate-pulse"
                        : "bg-gradient-to-tr from-bharat-blue to-bharat-royal text-white"
                    }`}
                  >
                    {m.sender === "user" ? (
                      <UserIcon className="w-4 h-4" />
                    ) : m.isEmergency ? (
                      <Ambulance className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>

                  <div className={`max-w-[85%] space-y-3 ${m.sender === "user" ? "text-right" : ""}`}>
                    {/* Message Bubble */}
                    <div
                      className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed relative ${
                        m.sender === "user"
                          ? "bg-bharat-blue text-white rounded-tr-none shadow-xs text-left"
                          : m.isEmergency
                          ? "bg-rose-50/70 text-rose-950 rounded-tl-none border border-rose-300 shadow-xs text-left"
                          : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-xs text-left"
                      }`}
                    >
                      {/* Intent & Category Header if Assistant */}
                      {m.sender === "assistant" && (
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 text-[10px] font-bold text-slate-400">
                          <div className="flex items-center space-x-2 uppercase tracking-wider">
                            {m.category && (
                              <span>Sector: <strong className={m.isEmergency ? "text-rose-700" : "text-bharat-royal"}>{m.category}</strong></span>
                            )}
                            {m.category && m.intent && <span>•</span>}
                            {m.intent && (
                              <span>Intent: <strong className="text-slate-700">{m.intent}</strong></span>
                            )}
                          </div>

                          {/* Read Aloud TTS button */}
                          <button
                            onClick={() => handleToggleSpeak(m.id, m.text)}
                            className="p-1 text-slate-400 hover:text-bharat-blue rounded-lg transition-colors flex items-center space-x-1"
                            title={speakingId === m.id ? "Stop voice" : "Listen aloud in regional language"}
                          >
                            {speakingId === m.id ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                                <span className="text-[10px] text-red-500 font-semibold">Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span className="text-[10px] hidden sm:inline">Listen</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      <p className="whitespace-pre-line">{m.text}</p>
                    </div>

                    {/* Prominent Red Emergency Alert Card if Emergency is detected */}
                    {m.isEmergency && (
                      <div className="p-4 bg-rose-600 text-white rounded-2xl text-left space-y-3 shadow-md animate-fade-in">
                        <div className="flex items-center space-x-2 text-white font-black text-xs uppercase tracking-wider">
                          <Ambulance className="w-4 h-4 animate-bounce" />
                          <span>Immediate Medical Emergency Action</span>
                        </div>
                        <p className="text-xs text-rose-100 leading-relaxed">
                          {m.emergencyGuidance || "If life-threatening symptoms are present, please dial 108 or proceed to the nearest emergency hospital casualty immediately."}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            href="tel:108"
                            className="px-3.5 py-2 bg-white text-rose-700 hover:bg-rose-50 text-xs font-black rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call 108 Ambulance</span>
                          </a>

                          <Link
                            href="/healthcare/hospitals?emergency=true"
                            className="px-3.5 py-2 bg-rose-800 hover:bg-rose-900 border border-white/30 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
                          >
                            <Hospital className="w-3.5 h-3.5" />
                            <span>Nearest Emergency Hospital</span>
                          </Link>

                          <a
                            href="tel:104"
                            className="px-3.5 py-2 bg-rose-900/80 hover:bg-rose-950 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>104 Health Line</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Action Pills */}
                    {m.recommendedActions && m.recommendedActions.length > 0 && (
                      <div className="flex flex-wrap gap-2 text-left">
                        {m.recommendedActions.map((action, i) => (
                          <button
                            key={i}
                            onClick={() => handleActionClick(action)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-xs font-semibold text-bharat-navy flex items-center space-x-1.5 transition-all shadow-2xs"
                          >
                            <span>{action.label}</span>
                            <ArrowRight className="w-3 h-3 text-bharat-saffron" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Inline Complaint Creation Prompt Card */}
                    {m.complaintPrompt && (
                      <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-left">
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-800 mb-1">
                          <FileQuestion className="w-4 h-4 text-bharat-saffron" />
                          <span>Detected Grievance Need</span>
                        </div>
                        <h5 className="font-bold text-slate-900 text-sm">{m.complaintPrompt.title}</h5>
                        <p className="text-xs text-slate-600 mt-1">{m.complaintPrompt.description}</p>
                        <div className="mt-3 flex items-center space-x-2">
                          <Link
                            href={`/complaints/new?title=${encodeURIComponent(m.complaintPrompt.title)}&desc=${encodeURIComponent(m.complaintPrompt.description)}&cat=${m.complaintPrompt.category_name || "Roads"}`}
                            className="px-3.5 py-1.5 bg-bharat-saffron hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center space-x-1"
                          >
                            <span>Lodge Grievance Now</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* Inline Service Recommendation Cards */}
                    {m.serviceRecommendations && m.serviceRecommendations.length > 0 && (
                      <div className="space-y-2 text-left">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Recommended Services
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {m.serviceRecommendations.map((svc) => (
                            <div key={svc.service_id} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                                  {svc.category}
                                </span>
                                <span className="text-[10px] font-semibold text-emerald-600">
                                  {Math.round(svc.confidence * 100)}% match
                                </span>
                              </div>
                              <h5 className="font-bold text-xs text-slate-900 line-clamp-1">{svc.name}</h5>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{svc.reason}</p>
                              {svc.official_url && (
                                <a
                                  href={svc.official_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 inline-flex items-center space-x-1 text-[10px] font-bold text-bharat-blue"
                                >
                                  <span>Verify on Official Source</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Sources Section */}
                    {m.sources && m.sources.length > 0 && (
                      <div className="text-[10px] text-slate-400 text-left">
                        <span>Information referenced from: <strong>{m.sources.join(" • ")}</strong></span>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center space-x-3 text-left">
                  <div className="w-8 h-8 rounded-full bg-bharat-blue text-white flex items-center justify-center shrink-0 animate-pulse">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 flex items-center space-x-2 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-bharat-blue animate-ping" />
                    <span>
                      {assistantMode === "healthcare"
                        ? "Retrieving grounded health knowledge..."
                        : "Synthesizing verified civic data..."}
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Query Input Box */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2 bg-slate-50 p-2 rounded-2xl border border-slate-200 focus-within:border-bharat-blue focus-within:ring-2 focus-within:ring-bharat-blue/20 transition-all shadow-2xs"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  assistantMode === "healthcare"
                    ? "Ask about ABHA cards, PM-JAY hospital coverage, generic medicines..."
                    : t("ai_input_placeholder")
                }
                className="flex-1 bg-transparent px-3 py-1.5 text-xs sm:text-sm text-slate-900 focus:outline-none placeholder:text-slate-400"
              />

              <div className="flex items-center space-x-1 shrink-0">
                {/* Voice Input Button */}
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={`p-2 rounded-xl transition-all ${
                    isRecording
                      ? "bg-red-600 text-white animate-bounce"
                      : "text-slate-500 hover:text-bharat-blue hover:bg-slate-200/60"
                  }`}
                  title="Speak inquiry in English, Telugu, or Hindi"
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim() || loading}
                  className={`p-2.5 rounded-xl text-white transition-all disabled:opacity-40 shadow-xs ${
                    assistantMode === "healthcare"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-bharat-blue hover:bg-bharat-navy"
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>

            <p className="text-[10px] text-slate-400 text-center mt-2">
              BharatSetu AI assists in informational discovery. Verify eligibility on official portals before formal application.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-65px)] bg-slate-50 items-center justify-center">
          <div className="p-4 text-xs font-semibold text-slate-500">Loading Assistant...</div>
        </div>
      }
    >
      <AssistantContent />
    </Suspense>
  );
}
