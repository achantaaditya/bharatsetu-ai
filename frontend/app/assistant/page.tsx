"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Paperclip,
  Bot,
  User as UserIcon,
  Plus,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  FileQuestion,
  Compass,
  MessageSquare,
  AlertCircle
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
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
  createdAt: Date;
}

export default function AssistantPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load existing conversations
  useEffect(() => {
    if (user) {
      api.ai.getConversations().then(setConversations).catch(() => {});
    }
  }, [user]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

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
        createdAt: new Date()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const errMessage: Message = {
        id: String(Date.now() + 1),
        sender: "assistant",
        text: "I apologize, but I encountered a momentary connection difficulty. Please try your inquiry again.",
        createdAt: new Date()
      };
      setMessages((prev) => [...prev, errMessage]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setConversationId(null);
  };

  const handleVoiceToggle = () => {
    if (!isRecording) {
      setIsRecording(true);
      // Simulate real-time regional speech recognition
      setTimeout(() => {
        setIsRecording(false);
        const voiceQuery =
          language === "te"
            ? "నేను రైతును, అకాల వర్షాల వల్ల నా పంట దెబ్బతింది సాయం ఎలా?"
            : language === "hi"
            ? "मैं एक किसान हूँ और अप्रत्याशित बारिश से मेरी फसल नष्ट हो गई है।"
            : "I am a farmer and my crop is damaged because of unexpected rainfall.";
        setInputText(voiceQuery);
        handleSendMessage(voiceQuery);
      }, 2500);
    } else {
      setIsRecording(false);
    }
  };

  const handleActionClick = (action: any) => {
    if (action.action_type === "NAVIGATE_SERVICE") {
      if (action.payload?.path) router.push(action.payload.path);
      else if (action.payload?.category) router.push(`/services?category=${action.payload.category.toLowerCase()}`);
    } else if (action.action_type === "CREATE_COMPLAINT") {
      router.push("/complaints/new");
    } else if (action.action_type === "EXTERNAL_URL") {
      window.open(action.payload.url, "_blank");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 flex flex-col h-[calc(100vh-65px)] overflow-hidden">
        {/* Assistant Header */}
        <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-2xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-bharat-blue to-bharat-royal text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-extrabold text-slate-900">BharatSetu AI Citizen Assistant</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Context-aware guidance across public schemes, scholarships, and civic issue resolution
              </p>
            </div>
          </div>

          <button
            onClick={startNewChat}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Consultation</span>
          </button>
        </div>

        {/* Chat Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            /* Welcome Empty State */
            <div className="max-w-2xl mx-auto my-auto pt-6 text-center">
              <div className="w-14 h-14 rounded-3xl bg-blue-50 text-bharat-royal flex items-center justify-center mx-auto mb-4 border border-blue-200 shadow-sm">
                <Sparkles className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {t("ai_welcome_title")}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-8 leading-relaxed">
                {t("ai_welcome_desc")}
              </p>

              {/* Prompt Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <button
                  onClick={() => handleSendMessage("What government services may help me if I am a student?")}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                >
                  <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                    Student Opportunities
                  </span>
                  <span className="text-slate-500 text-[11px] mt-0.5 block">
                    “What government services may help me if I am a student?”
                  </span>
                </button>

                <button
                  onClick={() => handleSendMessage("I am a farmer and my crop is damaged because of unexpected rainfall.")}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                >
                  <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                    Crop Damage & Farming Aid
                  </span>
                  <span className="text-slate-500 text-[11px] mt-0.5 block">
                    “I am a farmer and my crop is damaged because of unexpected rainfall.”
                  </span>
                </button>

                <button
                  onClick={() => handleSendMessage("How can I report a damaged road in my locality?")}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                >
                  <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                    Lodge Local Complaint
                  </span>
                  <span className="text-slate-500 text-[11px] mt-0.5 block">
                    “How can I report a damaged road in my locality?”
                  </span>
                </button>

                <button
                  onClick={() => handleSendMessage("How do I track my active complaint?")}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xs transition-all text-xs group"
                >
                  <span className="font-bold text-slate-900 block group-hover:text-bharat-blue">
                    Complaint Status Tracking
                  </span>
                  <span className="text-slate-500 text-[11px] mt-0.5 block">
                    “How do I track my active complaint?”
                  </span>
                </button>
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
                        : "bg-gradient-to-tr from-bharat-blue to-bharat-royal text-white"
                    }`}
                  >
                    {m.sender === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] space-y-3 ${m.sender === "user" ? "text-right" : ""}`}>
                    {/* Message Bubble */}
                    <div
                      className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        m.sender === "user"
                          ? "bg-bharat-blue text-white rounded-tr-none shadow-xs text-left"
                          : "bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-xs text-left"
                      }`}
                    >
                      {/* Intent & Category Header if Assistant */}
                      {m.sender === "assistant" && m.category && (
                        <div className="flex items-center space-x-2 pb-2 mb-2 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          <span>Sector: <strong className="text-bharat-royal">{m.category}</strong></span>
                          <span>•</span>
                          <span>Intent: <strong className="text-slate-700">{m.intent}</strong></span>
                        </div>
                      )}

                      <p className="whitespace-pre-line">{m.text}</p>
                    </div>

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
                  <div className="p-3.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-500 flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-bharat-blue animate-ping" />
                    <span>Analyzing your inquiry against national public services...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom Input Console */}
        <div className="p-4 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto">
            {isRecording && (
              <div className="mb-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-xs text-red-700 animate-pulse">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-red-600" />
                  <span>Listening in {language === "te" ? "Telugu" : language === "hi" ? "Hindi" : "English"}... Speak your civic question now</span>
                </span>
                <span className="text-[10px] font-bold">Multilingual Speech Engine Active</span>
              </div>
            )}

            <div className="relative flex items-center bg-slate-50 border border-slate-300 focus-within:border-bharat-blue focus-within:ring-2 focus-within:ring-blue-100 rounded-2xl p-1.5 transition-all">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder={t("ai_input_placeholder")}
                className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none"
              />

              <div className="flex items-center space-x-1 pr-1">
                {/* Simulated Voice Input Button */}
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={`p-2 rounded-xl transition-all ${
                    isRecording
                      ? "bg-red-600 text-white animate-bounce"
                      : "text-slate-500 hover:text-bharat-blue hover:bg-slate-200/60"
                  }`}
                  title="Simulate Regional Voice Input (English, Telugu, Hindi)"
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                {/* Send Button */}
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || loading}
                  className="p-2.5 rounded-xl bg-bharat-blue hover:bg-bharat-navy text-white transition-all disabled:opacity-40 shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 text-center mt-2">
              BharatSetu AI assists in informational discovery. Verify eligibility on official portals before formal application.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
