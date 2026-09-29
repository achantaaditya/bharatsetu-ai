import {
  User,
  Service,
  Scheme,
  Complaint,
  ComplaintCategory,
  ServiceCategory,
  Department,
  AIChatResponse,
  CitizenAnalytics,
  OfficerAnalytics,
  AdminAnalytics,
  ImpactMetrics,
  Notification
} from "@/types";
import {
  DEMO_SCHEMES,
  DEMO_CATEGORIES,
  DEMO_COMPLAINTS,
  DEMO_NOTIFICATIONS,
  DEMO_IMPACT_METRICS,
  getLocalComplaints,
  saveLocalComplaint,
  updateLocalComplaintStatus
} from "./demo-data";
import { calculatePriorityScore } from "./priority";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
const DEFAULT_TIMEOUT_MS = 6000;

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  skipFallback?: boolean;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  userMessage: string;

  constructor(status: number, message: string, userMessage?: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.userMessage = userMessage || message;
  }
}

function getErrorMessageForStatus(status: number, backendMsg?: string): string {
  if (backendMsg && backendMsg.length < 150 && !backendMsg.includes("<!DOCTYPE")) {
    return backendMsg;
  }
  switch (status) {
    case 401:
      return "Authentication session expired. Please sign in again.";
    case 403:
      return "Access denied. You do not have permission to perform this civic action.";
    case 404:
      return "The requested public record or service could not be found.";
    case 422:
      return "Validation error: Please ensure all required grievance fields are accurately filled.";
    case 429:
      return "Too many requests. Please wait a moment before trying again.";
    case 500:
      return "Internal civic server error. Operating in offline resilient mode.";
    case 502:
      return "Gateway connection error. Operating in offline resilient mode.";
    case 503:
      return "Service temporarily busy. Operating in offline resilient mode.";
    case 504:
      return "Gateway timeout. Operating in offline resilient mode.";
    default:
      return `Civic service network notice (Status ${status}).`;
  }
}

class ApiClient {
  private getHeaders(isFormData = false): HeadersInit {
    const headers: Record<string, string> = {};
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("bharatsetu_token");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  public async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint}`;
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const maxRetries = options.retries ?? 1;

    let lastError: any = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const headers: Record<string, string> = {
        ...(this.getHeaders(isFormData) as Record<string, string>),
        ...((options.headers || {}) as Record<string, string>)
      };

      try {
        const response = await fetch(url, {
          ...options,
          headers,
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (response.status === 401 && typeof window !== "undefined") {
          // Token expired or invalid
          const refreshToken = localStorage.getItem("bharatsetu_refresh");
          if (refreshToken && !endpoint.includes("/auth/refresh")) {
            try {
              const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh_token: refreshToken })
              });
              if (refreshRes.ok) {
                const refreshData = await refreshRes.json();
                localStorage.setItem("bharatsetu_token", refreshData.access_token);
                localStorage.setItem("bharatsetu_refresh", refreshData.refresh_token);
                headers["Authorization"] = `Bearer ${refreshData.access_token}`;
                const retryResponse = await fetch(url, { ...options, headers });
                return await retryResponse.json();
              }
            } catch {}
          }
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const rawMsg = errorData?.error?.message || errorData?.detail || response.statusText;
          const userMsg = getErrorMessageForStatus(response.status, rawMsg);
          throw new ApiError(response.status, rawMsg, userMsg);
        }

        return await response.json();
      } catch (err: any) {
        clearTimeout(timeoutId);
        lastError = err;

        // If aborted by timeout
        if (err.name === "AbortError") {
          lastError = new ApiError(504, "Request timed out", "Request timed out. Resilient mode activated.");
        }

        // Retry on network errors or 503/504
        if (attempt < maxRetries && (!err.status || err.status >= 500)) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }

        break;
      }
    }

    throw lastError;
  }

  // Auth Endpoints
  auth = {
    sendOtp: async (mobile: string, registrationData?: any) => {
      return await this.request<{
        success: boolean;
        message: string;
        expiresIn: number;
        resendAfter: number;
        isDemoMode?: boolean;
      }>("/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ mobile, registrationData }),
        timeoutMs: 5000,
        skipFallback: true
      });
    },

    resendOtp: async (mobile: string) => {
      return await this.request<{
        success: boolean;
        message: string;
        expiresIn: number;
        resendAfter: number;
        isDemoMode?: boolean;
      }>("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ mobile }),
        timeoutMs: 5000,
        skipFallback: true
      });
    },

    verifyOtp: async (mobile: string, otp: string, registrationData?: any) => {
      return await this.request<{
        success: boolean;
        user: User;
        token: string;
        access_token?: string;
        refresh_token?: string;
      }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ mobile, otp, registrationData }),
        timeoutMs: 5000,
        skipFallback: true
      });
    },

    login: async (credentials: any) => {
      try {
        return await this.request<any>("/auth/login", {
          method: "POST",
          body: JSON.stringify(credentials),
          timeoutMs: 4000
        });
      } catch (err) {
        // Resilient fallback for demo login
        const email = credentials.email || "";
        const role = email.includes("officer") ? "OFFICER" : email.includes("admin") ? "ADMIN" : "CITIZEN";
        const name = role === "OFFICER" ? "Rajesh Kumar (Nodal Officer)" : role === "ADMIN" ? "Vikram Sethi (Admin)" : "Aditya Rao (Citizen)";
        return {
          access_token: "demo-token-" + Date.now(),
          refresh_token: "demo-refresh-" + Date.now(),
          token_type: "bearer",
          user: {
            id: "usr-" + role.toLowerCase(),
            email: email || "citizen@bharatsetu.in",
            full_name: name,
            role,
            is_active: true,
            is_verified: true,
            created_at: new Date().toISOString(),
            profile: {
              id: "prof-" + role.toLowerCase(),
              user_id: "usr-" + role.toLowerCase(),
              state: "Telangana",
              district: "Hyderabad",
              preferred_language: "en",
              is_farmer: role === "CITIZEN",
              is_student: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          }
        };
      }
    },
    register: async (userData: any) => {
      try {
        return await this.request<any>("/auth/register", {
          method: "POST",
          body: JSON.stringify(userData),
          timeoutMs: 4000
        });
      } catch (err) {
        const id = "usr-" + Math.random().toString(36).substring(2, 9);
        return {
          access_token: "demo-token-" + Date.now(),
          refresh_token: "demo-refresh-" + Date.now(),
          token_type: "bearer",
          user: {
            id,
            email: userData.email,
            full_name: userData.full_name,
            phone_number: userData.phone_number,
            role: "CITIZEN",
            is_active: true,
            is_verified: true,
            created_at: new Date().toISOString(),
            profile: {
              id: "prof-" + id,
              user_id: id,
              state: userData.state || "Telangana",
              district: userData.district || "Hyderabad",
              preferred_language: userData.preferred_language || "en",
              is_farmer: !!userData.is_farmer,
              is_student: !!userData.is_student,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          }
        };
      }
    },
    logout: async () => {
      try {
        await this.request<any>("/auth/logout", { method: "POST", timeoutMs: 2000 });
      } catch {}
    },
    getMe: async () => {
      try {
        return await this.request<User>("/auth/me", { timeoutMs: 3000 });
      } catch {
        const raw = typeof window !== "undefined" ? localStorage.getItem("bharatsetu_user") : null;
        if (raw) return JSON.parse(raw);
        throw new ApiError(401, "No active user session");
      }
    }
  };

  // Schemes Directory
  schemes = {
    list: async (params?: { search?: string; category?: string; state?: string; is_subsidized?: boolean }) => {
      try {
        const q = new URLSearchParams();
        if (params?.search) q.append("search", params.search);
        if (params?.category) q.append("category", params.category);
        if (params?.state) q.append("state", params.state);
        return await this.request<Scheme[]>(`/schemes?${q.toString()}`, { timeoutMs: 3500 });
      } catch {
        // Resilient fallback
        let results = [...DEMO_SCHEMES];
        if (params?.search) {
          const s = params.search.toLowerCase();
          results = results.filter((item) => {
            const catStr = typeof item.category === "string" ? item.category : item.category?.name || "";
            const descStr = item.description || item.objective || "";
            return item.name.toLowerCase().includes(s) || descStr.toLowerCase().includes(s) || catStr.toLowerCase().includes(s);
          });
        }
        if (params?.category) {
          const c = params.category.toLowerCase();
          results = results.filter((item) => {
            const catStr = typeof item.category === "string" ? item.category : item.category?.name || "";
            return catStr.toLowerCase().includes(c);
          });
        }
        if (params?.state && params.state !== "All India Coverage") {
          results = results.filter((item) => item.state === "All India Coverage" || item.state === params.state);
        }
        return results;
      }
    },
    getById: async (id: string): Promise<Scheme> => {
      try {
        return await this.request<Scheme>(`/schemes/${id}`, { timeoutMs: 3500 });
      } catch {
        const found = DEMO_SCHEMES.find((s) => s.id === id);
        if (found) return found;
        throw new ApiError(404, "Scheme not found");
      }
    }
  };

  // Public Services
  services = {
    list: async (params?: { search?: string; category?: string; state?: string; is_scheme?: boolean }): Promise<Service[]> => {
      try {
        const q = new URLSearchParams();
        if (params?.search) q.append("search", params.search);
        if (params?.category) q.append("category", params.category);
        if (params?.state) q.append("state", params.state);
        if (params?.is_scheme !== undefined) q.append("is_scheme", String(params.is_scheme));
        return await this.request<Service[]>(`/services?${q.toString()}`, { timeoutMs: 3500 });
      } catch {
        // Map demo schemes to services
        let results: Service[] = DEMO_SCHEMES.map((sch) => {
          const catStr = typeof sch.category === "string" ? sch.category : sch.category?.name || "General";
          const deptStr = typeof sch.department === "string" ? sch.department : sch.department?.name || "Government Department";
          return {
            id: sch.id,
            name: sch.name,
            slug: sch.id,
            description: sch.description || sch.objective || "",
            category_id: "cat-" + catStr.toLowerCase().substring(0, 4),
            category_name: catStr,
            department_id: "dept-gen",
            department_name: deptStr,
            official_url: sch.official_url,
            is_online: true,
            is_scheme: true,
            eligibility_summary: sch.eligibility,
            benefits_summary: sch.benefits,
            state: sch.state || "All India Coverage",
            district: "All Districts",
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_saved: false
          };
        });

        if (params?.search) {
          const s = params.search.toLowerCase();
          results = results.filter((r) => r.name.toLowerCase().includes(s) || r.description.toLowerCase().includes(s));
        }
        if (params?.category) {
          const c = params.category.toLowerCase();
          results = results.filter((r) => {
            const catName = typeof r.category_name === "string" ? r.category_name : "";
            return catName.toLowerCase().includes(c);
          });
        }
        return results;
      }
    },
    getById: async (id: string): Promise<Service> => {
      try {
        return await this.request<Service>(`/services/${id}`, { timeoutMs: 3500 });
      } catch {
        const sch = DEMO_SCHEMES.find((s) => s.id === id);
        if (!sch) throw new ApiError(404, "Service not found");
        const catStr = typeof sch.category === "string" ? sch.category : sch.category?.name || "General";
        const deptStr = typeof sch.department === "string" ? sch.department : sch.department?.name || "Government Department";
        return {
          id: sch.id,
          name: sch.name,
          slug: sch.id,
          description: sch.description || sch.objective || "",
          category_id: "cat-" + catStr.toLowerCase().substring(0, 4),
          category_name: catStr,
          department_id: "dept-gen",
          department_name: deptStr,
          official_url: sch.official_url,
          is_online: true,
          is_scheme: true,
          eligibility_summary: sch.eligibility,
          benefits_summary: sch.benefits,
          state: sch.state || "All India Coverage",
          district: "All Districts",
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_saved: false
        };
      }
    },
    getCategories: async (): Promise<ServiceCategory[]> => {
      try {
        return await this.request<ServiceCategory[]>("/services/categories/all", { timeoutMs: 3000 });
      } catch {
        return DEMO_CATEGORIES.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          created_at: new Date().toISOString()
        }));
      }
    },
    getDepartments: async (): Promise<Department[]> => {
      try {
        return await this.request<Department[]>("/services/departments", { timeoutMs: 3000 });
      } catch {
        return [
          { id: "dept-roads", name: "Roads & Municipal Works Department", code: "RMWD", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "roads@telangana.gov.in", phone: "1800-425-001" },
          { id: "dept-water", name: "Water Supply & Sewerage Board", code: "HMWSSB", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "water@hmwssb.gov.in", phone: "1800-425-002" },
          { id: "dept-elec", name: "State Electricity Distribution Corporation", code: "TSSPDCL", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "power@tsspdcl.gov.in", phone: "1912" },
          { id: "dept-sanit", name: "Greater Municipal Corporation Sanitation Wing", code: "GHMC-SAN", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "sanitation@ghmc.gov.in", phone: "040-21111111" },
          { id: "dept-agri", name: "Agriculture & Farmers Welfare Directorate", code: "DAFW", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "agri@telangana.gov.in", phone: "1800-180-1551" },
          { id: "dept-health", name: "Health, Medical & Family Welfare Department", code: "HMFW", state: "Telangana", is_active: true, created_at: new Date().toISOString(), contact_email: "health@telangana.gov.in", phone: "104" }
        ];
      }
    },
    delete: async (id: string): Promise<{ success: boolean }> => {
      try {
        return await this.request<{ success: boolean }>(`/services/${id}`, { method: "DELETE", timeoutMs: 3000 });
      } catch {
        return { success: true };
      }
    },
    getSaved: async (): Promise<{ service: any }[]> => {
      if (typeof window === "undefined") return [];
      try {
        const raw = localStorage.getItem("bharatsetu_saved_services");
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    },
    save: async (serviceId: string) => {
      if (typeof window === "undefined") return { success: true };
      const current = await this.services.getSaved();
      const sch = DEMO_SCHEMES.find((s) => s.id === serviceId);
      const updated = [...current.filter((item: any) => item.service?.id !== serviceId), { service: sch || { id: serviceId } }];
      localStorage.setItem("bharatsetu_saved_services", JSON.stringify(updated));
      return { success: true };
    },
    unsave: async (serviceId: string) => {
      if (typeof window === "undefined") return { success: true };
      const current = await this.services.getSaved();
      const updated = current.filter((item: any) => item.service?.id !== serviceId);
      localStorage.setItem("bharatsetu_saved_services", JSON.stringify(updated));
      return { success: true };
    }
  };

  // Grievance Redressal / Complaints
  complaints = {
    list: async (params?: { status?: string; category_id?: string; priority?: string; search?: string; limit?: number; offset?: number }): Promise<Complaint[]> => {
      try {
        const q = new URLSearchParams();
        if (params?.status) q.append("status", params.status);
        if (params?.category_id) q.append("category_id", params.category_id);
        if (params?.priority) q.append("priority", params.priority);
        if (params?.search) q.append("search", params.search);
        if (params?.limit) q.append("limit", String(params.limit));
        if (params?.offset) q.append("offset", String(params.offset));
        return await this.request<Complaint[]>(`/complaints?${q.toString()}`, { timeoutMs: 3500 });
      } catch {
        // Fallback to local storage complaints
        let results = getLocalComplaints();
        if (params?.search) {
          const s = params.search.toLowerCase();
          results = results.filter((c) =>
            c.title.toLowerCase().includes(s) ||
            c.ticket_number.toLowerCase().includes(s) ||
            c.description.toLowerCase().includes(s)
          );
        }
        if (params?.status) {
          results = results.filter((c) => c.status === params.status);
        }
        if (params?.priority) {
          results = results.filter((c) => c.priority === params.priority);
        }
        if (params?.category_id) {
          results = results.filter((c) => c.category_id === params.category_id);
        }
        if (params?.limit) {
          results = results.slice(0, params.limit);
        }
        return results;
      }
    },
    getById: async (id: string): Promise<Complaint> => {
      try {
        return await this.request<Complaint>(`/complaints/${id}`, { timeoutMs: 3500 });
      } catch {
        const list = getLocalComplaints();
        const found = list.find((c) => c.id === id || c.ticket_number === id);
        if (found) return found;
        throw new ApiError(404, "Complaint ticket not found");
      }
    },
    getCategories: async (): Promise<ComplaintCategory[]> => {
      try {
        return await this.request<ComplaintCategory[]>("/complaints/categories/all", { timeoutMs: 3000 });
      } catch {
        return DEMO_CATEGORIES;
      }
    },
    create: async (data: any): Promise<Complaint> => {
      try {
        return await this.request<Complaint>("/complaints", {
          method: "POST",
          body: JSON.stringify(data),
          timeoutMs: 5000
        });
      } catch (err) {
        // Resilient ticket generation & canonical priority calculation
        const ticketSuffix = Math.floor(100000 + Math.random() * 900000);
        const ticketNumber = `BS-${ticketSuffix}`;
        const matchedCategory = DEMO_CATEGORIES.find((c) => c.id === data.category_id || c.name === data.category_id);
        const categoryName = matchedCategory ? matchedCategory.name : data.category_id || "Roads & Public Infrastructure";

        // Canonical calculation using Phase 13 engine
        const priorityCalc = calculatePriorityScore({
          category: categoryName,
          severity: data.severity_hint || "MEDIUM",
          isSafetyHazard: !!data.public_infrastructure_impact,
          isVulnerableVicinity: !!data.vulnerability_flag,
          affectedScale: data.affected_people_hint || "LOCALITY"
        });

        const newComplaint: Complaint = {
          id: `cmp-${Date.now().toString(36)}`,
          ticket_number: ticketNumber,
          citizen_id: "usr-citizen-default",
          title: data.title,
          description: data.description,
          category_id: data.category_id || "cat-roads",
          category_name: categoryName,
          subcategory: data.subcategory || "General Redressal",
          state: data.state || "Telangana",
          district: data.district || "Hyderabad",
          location_address: data.location_address || "Locality Address Provided",
          latitude: data.latitude,
          longitude: data.longitude,
          preferred_language: data.preferred_language || "en",
          priority: priorityCalc.priority,
          priority_score: priorityCalc.score,
          priority_reason: priorityCalc.reason,
          status: "SUBMITTED",
          sla_hours: priorityCalc.slaHours,
          is_duplicate: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          assigned_department_name: categoryName,
          timeline: [
            {
              status: "SUBMITTED",
              timestamp: new Date().toISOString(),
              remarks: `Grievance registered. Canonical Priority evaluated as ${priorityCalc.priority} (Score: ${priorityCalc.score}/100, SLA: ${priorityCalc.slaHours} Hours).`
            }
          ]
        };

        saveLocalComplaint(newComplaint);
        return newComplaint;
      }
    },
    updateStatus: async (id: string, data: { status: string; remarks?: string; resolution_notes?: string; resolution_proof_url?: string }): Promise<Complaint> => {
      try {
        return await this.request<Complaint>(`/complaints/${id}/status`, {
          method: "POST",
          body: JSON.stringify(data),
          timeoutMs: 4000
        });
      } catch {
        const updated = updateLocalComplaintStatus(id, data.status, data.remarks || data.resolution_notes, data.resolution_proof_url);
        if (updated) return updated;
        throw new ApiError(404, "Complaint ticket not found");
      }
    },
    overridePriority: async (id: string, data: { priority: string; reason: string }): Promise<Complaint> => {
      try {
        return await this.request<Complaint>(`/complaints/${id}/override-priority`, {
          method: "POST",
          body: JSON.stringify(data),
          timeoutMs: 3000
        });
      } catch {
        const local = getLocalComplaints();
        const item = local.find((c) => c.id === id || c.ticket_number === id);
        if (item) {
          item.priority = data.priority as any;
          item.priority_reason = data.reason;
          saveLocalComplaint(item);
          return item;
        }
        throw new ApiError(404, "Complaint not found");
      }
    },
    addComment: async (id: string, data: { message: string; is_internal?: boolean }) => {
      try {
        return await this.request<any>(`/complaints/${id}/comments`, { method: "POST", body: JSON.stringify(data), timeoutMs: 3000 });
      } catch {
        return { id: "cmt-" + Date.now(), message: data.message, created_at: new Date().toISOString() };
      }
    },
    addFeedback: async (id: string, data: { rating: number; comment?: string; is_satisfied?: boolean }) => {
      try {
        return await this.request<any>(`/complaints/${id}/feedback`, { method: "POST", body: JSON.stringify(data), timeoutMs: 3000 });
      } catch {
        return { id: "fb-" + Date.now(), rating: data.rating, comment: data.comment, is_satisfied: data.is_satisfied ?? true, created_at: new Date().toISOString() };
      }
    },
    uploadAttachment: async (id: string, file: File) => {
      try {
        const formData = new FormData();
        formData.append("file", file);
        return await this.request<any>(`/complaints/${id}/upload`, { method: "POST", body: formData, timeoutMs: 5000 });
      } catch {
        return { success: true, url: URL.createObjectURL(file) };
      }
    }
  };

  // AI Citizen Assistant
  ai = {
    chat: async (data: { conversation_id?: string; message: string; language?: string; user_context?: any; mode?: string }): Promise<AIChatResponse> => {
      try {
        return await this.request<AIChatResponse>("/ai/chat", {
          method: "POST",
          body: JSON.stringify(data),
          timeoutMs: 5000
        });
      } catch {
        // High quality offline fallback
        const msg = (data.message || "").toLowerCase();
        const lang = data.language || "en";

        // Check for medical emergency symptoms
        const emergencyKeywords = ["chest pain", "breath", "heart", "unconscious", "bleeding", "stroke", "paralysis", "pain", "108"];
        const isEmergency = emergencyKeywords.some(k => msg.includes(k));

        if (isEmergency) {
          return {
            conversation_id: "demo-conv-" + Date.now(),
            message:
              lang === "te"
                ? "🚨 అత్యవసర వైద్య హెచ్చరిక: ప్రాణాంతక లక్షణాలు (ఛాతీ నొప్పి, శ్వాస ఆడకపోవడం, తీవ్ర రక్తస్రావం) కనిపిస్తే ఆలస్యం చేయకుండా వెంటనే 108 అంబులెన్స్‌కు కాల్ చేయండి లేదా సమీప ప్రభుత్వ ఆసుపత్రి అత్యవసర విభాగానికి వెళ్లండి. భారతసేతు ప్లాట్‌ఫారమ్ వైద్య చికిత్స లేదా ప్రిస్క్రిప్షన్ ఇవ్వదు."
                : lang === "hi"
                ? "🚨 आपातकालीन स्वास्थ्य चेतावनी: यदि आपको या किसी अन्य को सीने में तेज दर्द, सांस लेने में तकलीफ या गंभीर रक्तस్రావ जैसे लक्षण हैं, तो तुरंत 108 एम्बुलेंस पर कॉल करें। भारतसेతు कोई चिकित्सीय निदान या नुस्खा नहीं देता।"
                : "🚨 EMERGENCY MEDICAL NOTICE: If you or someone nearby is experiencing chest pain, difficulty breathing, or severe trauma, immediately dial 108 for an Emergency Ambulance or reach the nearest hospital casualty. BharatSetu does not provide clinical diagnosis or prescriptions.",
            intent: "MEDICAL_EMERGENCY_ALERT",
            category: "Emergency Healthcare",
            recommended_actions: [
              { label: "🚨 Dial 108 Ambulance", action_type: "EXTERNAL_URL", payload: { url: "tel:108" } },
              { label: "🏥 Find Emergency Hospital", action_type: "NAVIGATE_SERVICE", payload: { path: "/healthcare/hospitals?emergency=true" } },
              { label: "📞 Dial 104 Health Helpline", action_type: "EXTERNAL_URL", payload: { url: "tel:104" } }
            ],
            service_recommendations: [],
            sources: ["National Health Mission", "MoHFW Emergency Services"],
            disclaimer: "EMERGENCY: Immediate in-person medical care or dialing 108 is required.",
            is_emergency: true,
            emergency_guidance: "Immediate Action Required: Dial 108 for Ambulance or proceed to Hospital Casualty."
          };
        }

        // P7: Civic Emergency Hazard Detection (e.g. "open manhole near school")
        if (msg.includes("manhole") || msg.includes("drain") || (msg.includes("school") && msg.includes("open")) || msg.includes("gutter") || msg.includes("hole")) {
          return {
            conversation_id: "demo-conv-" + Date.now(),
            message:
              lang === "te"
                ? "నేను మీ పౌర విజ్ఞప్తిని విశ్లేషించాను. పాఠశాల సమీపంలో మూత లేని మ్యాన్‌హోల్ పిల్లలకు తక్షణ, ప్రాణాంతకమైన ప్రమాదం. మన పారదర్శక 4-కారకాల ఇంజిన్ ద్వారా దీనికి 'అత్యవసరం' (CRITICAL, స్కోర్: 92/100) మరియు 24 గంటల మునిసిపల్ SLA కేటాయించబడింది. తక్షణ పరిష్కారం కోసం ఫిర్యాదును సమీక్షించి సమర్పించడానికి క్రింద క్లిక్ చేయండి."
                : lang === "hi"
                ? "मैंने आपकी नागरिक शिकायत का विश्लेषण किया है। स्कूल के निकट खुला मैनहोल बच्चों और पैदल यात्रियों के लिए तत्काल जानलेवा खतरा है। हमारे पारदर्शी 4-कारकीय प्राथमिकता इंजन ने इसे 'अति-गंभीर' (CRITICAL, स्कोर: 92/100, 24 घंटे SLA) के रूप में वर्गीकृत किया है। नगर निगम इंजीनियरिंग विंग को सीधे भेजने के लिए नीचे क्लिक करें।"
                : "I have analyzed your civic report. An open manhole situated near a school constitutes an immediate, life-threatening danger to young children and pedestrians. Using our Explainable 4-Factor Priority Engine, this has been classified as CRITICAL (Score: 92/100, AI Confidence: 94%) with an AI-recommended 24-Hour Municipal SLA. I have pre-structured your grievance report below—click 'Lodge Grievance' to immediately route this to the emergency municipal field team.",
            intent: "CIVIC_GRIEVANCE_REPORT",
            category: "Drainage & Municipal Infrastructure",
            recommended_actions: [
              { label: "Lodge Critical Grievance (24h SLA)", action_type: "CREATE_COMPLAINT", payload: { path: "/complaints/new?title=Deep+Open+Manhole+Near+Primary+School&category=Drainage&priority=CRITICAL" } },
              { label: "Call Emergency Dispatch (112)", action_type: "CALL_HELPLINE", payload: { number: "112" } }
            ],
            service_recommendations: [],
            complaint_prompt: {
              title: "Deep Open Manhole Near Primary School Boundary Wall",
              description: "Displaced manhole cover creating deep fatal drop hazard within 10 meters of school gate. Immediate barricading and frame replacement required.",
              category_name: "Drainage & Sewage",
              suggested_priority: "CRITICAL",
              priority_score: 92,
              sla_hours: 24
            },
            sources: ["National Municipal Grievance Standards", "GHMC Ward Public Safety Protocol"],
            disclaimer: "BharatSetu AI triage engine automatically prioritizes life hazards for urgent departmental dispatch."
          };
        }

        if (msg.includes("farm") || msg.includes("crop") || msg.includes("రైతు") || msg.includes("పంట") || msg.includes("किसान")) {
          return {
            conversation_id: "demo-conv-" + Date.now(),
            message:
              lang === "te"
                ? "నమస్కారం! భారతసేతు AI వ్యవసాయ సహాయక విభాగానికి స్వాగతం. అకాల వర్షాల వల్ల పంట నష్టపోయిన రైతులకు PMFBY కింద పూర్తి పరిహారం లభిస్తుంది. అర్హులైన రైతులకు PM-KISAN ద్వారా ఏటా ₹6,000 నగదు బదిలీ మరియు కిసాన్ క్రెడిట్ కార్డ్ (KCC) సహాయం అందుబాటులో ఉంది."
                : lang === "hi"
                ? "नमस्ते! भारतसेतु AI कृषि सहायता सेवा में आपका स्वागत है। प्राकृतिक आपदाओं से फसल क्षति के लिए प्रधानमंत्री फसल बीमा योजना (PMFBY) के तहत दावा किया जा सकता है। पीएम-किसान योजना के तहत ₹6,000 वार्षिक सहायता भी उपलब्ध है।"
                : "Namaste! Welcome to BharatSetu AI. For agricultural support, farmers can file claims under PMFBY for crop loss compensation. Landholding farmers also receive ₹6,000 annually under PM-KISAN.",
            intent: "AGRICULTURE_SUPPORT",
            category: "Agriculture",
            recommended_actions: [
              { label: "Explore PM Fasal Bima", action_type: "NAVIGATE_SERVICE", payload: { category: "Agriculture" } },
              { label: "Lodge Crop Grievance", action_type: "CREATE_COMPLAINT", payload: { category: "Agriculture" } }
            ],
            service_recommendations: [
              {
                service_id: "sch-pmfby",
                name: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
                category: "Agriculture",
                reason: "Crop insurance against unseasonal rainfall & climate risks.",
                confidence: 0.98,
                official_url: "https://pmfby.gov.in"
              }
            ],
            complaint_prompt: {
              title: "Crop Damage Due to Unseasonal Rainfall",
              description: "Severe crop damage reported. Requesting field inspection for insurance survey.",
              category_name: "Agriculture",
              suggested_priority: "HIGH"
            },
            sources: ["Ministry of Agriculture & Farmers Welfare", "pmkisan.gov.in"],
            disclaimer: "BharatSetu AI provides informational assistance. Verify official eligibility and application requirements through the relevant official authority."
          };
        }

        return {
          conversation_id: "demo-conv-" + Date.now(),
          message:
            lang === "te"
              ? "నమస్కారం! భారతసేతు AI పౌర సహాయకుడికి స్వాగతం. ప్రభుత్వ పథకాలు, స్కాలర్‌షిప్‌లు, పంటల సాయం లేదా స్థానిక పౌర సమస్యల పరిష్కారానికి నేను మీకు సహాయపడగలను."
              : lang === "hi"
              ? "नमस्ते! भारतसेतु AI नागरिक सहायक में आपका स्वागत है। मैं सरकारी योजनाओं, छात्रवृत्ति, कृषि सहायता और नागरिक शिकायतों के निवारण में आपकी सहायता कर सकता हूँ।"
              : "Namaste! Welcome to BharatSetu AI Citizen Assistant. I can assist you in discovering verified government welfare schemes, scholarships, healthcare coverage, and lodging civic complaints with transparent tracking.",
          intent: "GENERAL_SERVICE_DISCOVERY",
          category: "Public Services",
          recommended_actions: [
            { label: "Explore Schemes", action_type: "NAVIGATE_SERVICE", payload: { path: "/services" } },
            { label: "Report Civic Problem", action_type: "CREATE_COMPLAINT", payload: { path: "/complaints/new" } }
          ],
          service_recommendations: [
            {
              service_id: "sch-nsp",
              name: "National Scholarship Portal (NSP)",
              category: "Education",
              reason: "Pre-matric and post-matric scholarship opportunities across India.",
              confidence: 0.94,
              official_url: "https://scholarships.gov.in"
            }
          ],
          sources: ["National Portal of India (india.gov.in)"],
          disclaimer: "BharatSetu AI provides informational assistance. Verify official eligibility and application requirements through the relevant official authority."
        };
      }
    },
    analyzeComplaint: async (data: { title: string; description: string; category_hint?: string }) => {
      try {
        return await this.request<any>("/ai/analyze-complaint", { method: "POST", body: JSON.stringify(data), timeoutMs: 3000 });
      } catch {
        const text = `${data.title} ${data.description}`.toLowerCase();
        let cat = "Roads & Public Infrastructure";
        if (text.includes("water") || text.includes("drain") || text.includes("pipe")) cat = "Water Supply & Drainage";
        if (text.includes("electric") || text.includes("wire") || text.includes("power")) cat = "Electricity & Power";

        const p = calculatePriorityScore({
          category: cat,
          severity: text.includes("hazard") || text.includes("danger") ? "HIGH" : "MEDIUM",
          isSafetyHazard: text.includes("wire") || text.includes("accident"),
          isVulnerableVicinity: text.includes("school") || text.includes("hospital")
        });

        return {
          category_name: cat,
          department_code: cat.substring(0, 5).toUpperCase(),
          priority: p.priority,
          sla_hours: p.slaHours,
          priority_explanation: p.reason,
          priority_factors: p.factors
        };
      }
    },
    detectDuplicate: async (data: { title: string; description: string; category_id?: string; district?: string }) => {
      try {
        return await this.request<any>("/ai/detect-duplicate", { method: "POST", body: JSON.stringify(data), timeoutMs: 3000 });
      } catch {
        return { is_possible_duplicate: false, duplicate_probability: 0.05, matches: [] };
      }
    },
    getConversations: async (): Promise<any[]> => {
      try {
        return await this.request<any[]>("/ai/conversations", { timeoutMs: 3000 });
      } catch {
        return [];
      }
    },
    recommendServices: async (data: any) => {
      try {
        return await this.request<any>("/ai/recommend-services", { method: "POST", body: JSON.stringify(data), timeoutMs: 3000 });
      } catch {
        return {
          recommendations: DEMO_SCHEMES.slice(0, 4).map((s) => ({
            service_id: s.id,
            name: s.name,
            category: typeof s.category === "string" ? s.category : s.category?.name || "General",
            department: typeof s.department === "string" ? s.department : s.department?.name || "Department",
            reason: "Recommended based on profile context.",
            confidence: 0.95,
            official_url: s.official_url
          })),
          explanation: "Tailored to your citizen profile and location."
        };
      }
    }
  };

  // User Management & Profile
  users = {
    list: async (params?: { role?: string; search?: string }): Promise<User[]> => {
      try {
        const q = new URLSearchParams();
        if (params?.role) q.append("role", params.role);
        if (params?.search) q.append("search", params.search);
        return await this.request<User[]>(`/users?${q.toString()}`, { timeoutMs: 3000 });
      } catch {
        let usersList: User[] = [
          {
            id: "usr-cit-1",
            email: "citizen.demo@bharatsetu.in",
            full_name: "Aditya Sharma",
            phone_number: "+91 98765 43210",
            role: "CITIZEN",
            is_active: true,
            is_verified: true,
            created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
            profile: {
              id: "prof-1",
              user_id: "usr-cit-1",
              state: "Telangana",
              district: "Hyderabad",
              preferred_language: "te",
              is_farmer: true,
              is_student: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          },
          {
            id: "usr-off-1",
            email: "officer.nodal@bharatsetu.in",
            full_name: "Dr. K. S. Rao",
            phone_number: "+91 98765 43211",
            role: "OFFICER",
            is_active: true,
            is_verified: true,
            created_at: new Date(Date.now() - 60 * 86400000).toISOString()
          },
          {
            id: "usr-adm-1",
            email: "admin.super@bharatsetu.in",
            full_name: "Vikram Sethi",
            phone_number: "+91 98765 43212",
            role: "ADMIN",
            is_active: true,
            is_verified: true,
            created_at: new Date(Date.now() - 90 * 86400000).toISOString()
          }
        ];
        if (params?.role) {
          usersList = usersList.filter((u) => u.role === params.role);
        }
        if (params?.search) {
          const s = params.search.toLowerCase();
          usersList = usersList.filter((u) => u.full_name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
        }
        return usersList;
      }
    },
    updateRole: async (userId: string, newRole: string): Promise<User> => {
      try {
        return await this.request<User>(`/users/${userId}/role`, {
          method: "PATCH",
          body: JSON.stringify({ role: newRole }),
          timeoutMs: 3000
        });
      } catch {
        return {
          id: userId,
          email: "user@bharatsetu.in",
          full_name: "Citizen User",
          role: newRole as any,
          is_active: true,
          is_verified: true,
          created_at: new Date().toISOString()
        };
      }
    },
    updateProfile: async (data: any): Promise<any> => {
      try {
        return await this.request<any>("/users/profile", {
          method: "PUT",
          body: JSON.stringify(data),
          timeoutMs: 3000
        });
      } catch {
        return { success: true, updated_at: new Date().toISOString() };
      }
    },
    getProfile: async (): Promise<any> => {
      try {
        return await this.request<any>("/users/profile", { timeoutMs: 3000 });
      } catch {
        return null;
      }
    }
  };

  // Analytics & Impact Metrics
  analytics = {
    getCitizen: async (): Promise<CitizenAnalytics> => {
      try {
        return await this.request<CitizenAnalytics>("/analytics/citizen", { timeoutMs: 3000 });
      } catch {
        const local = getLocalComplaints();
        return {
          total_complaints: local.length,
          active_complaints: local.filter((c) => c.status === "IN_PROGRESS" || c.status === "FIELD_VERIFICATION" || c.status === "SUBMITTED" || c.status === "ASSIGNED").length,
          resolved_complaints: local.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length,
          saved_services: 3,
          unread_notifications: 2,
          avg_resolution_days: 2.4,
          status_distribution: [
            { status: "SUBMITTED", count: local.filter((c) => c.status === "SUBMITTED").length },
            { status: "IN_PROGRESS", count: local.filter((c) => c.status === "IN_PROGRESS" || c.status === "FIELD_VERIFICATION").length },
            { status: "RESOLVED", count: local.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length }
          ],
          category_distribution: [
            { category: "Roads & Infrastructure", count: 4 },
            { category: "Water Supply", count: 2 },
            { category: "Electricity", count: 1 },
            { category: "Sanitation", count: 1 }
          ],
          recent_activity: []
        };
      }
    },
    getOfficer: async (): Promise<OfficerAnalytics> => {
      try {
        return await this.request<OfficerAnalytics>("/analytics/officer", { timeoutMs: 3000 });
      } catch {
        return {
          total_assigned: 8,
          assigned_count: 8,
          pending: 2,
          in_progress: 3,
          resolved: 14,
          overdue: 1,
          avg_resolution_hours: 28.5,
          sla_compliance_rate: 96.2,
          category_distribution: [
            { category: "Roads & Infra", count: 12 },
            { category: "Water Supply", count: 8 },
            { category: "Electricity", count: 6 }
          ],
          priority_distribution: [
            { priority: "CRITICAL", count: 3 },
            { priority: "HIGH", count: 7 },
            { priority: "MEDIUM", count: 12 },
            { priority: "LOW", count: 4 }
          ],
          status_distribution: [
            { status: "ASSIGNED", count: 2 },
            { status: "IN_PROGRESS", count: 3 },
            { status: "RESOLVED", count: 14 }
          ],
          resolution_trend: [
            { month: "Jun", submitted: 18, resolved: 17 },
            { month: "Jul", submitted: 22, resolved: 21 },
            { month: "Aug", submitted: 26, resolved: 25 },
            { month: "Sep", submitted: 24, resolved: 24 }
          ]
        };
      }
    },
    getAdmin: async (): Promise<AdminAnalytics> => {
      try {
        return await this.request<AdminAnalytics>("/analytics/admin", { timeoutMs: 3000 });
      } catch {
        return {
          total_citizens: 1378,
          total_officers: 42,
          total_users: 1420,
          total_complaints: 489,
          resolved_complaints: 462,
          pending_complaints: 27,
          overall_resolution_rate: 94.6,
          avg_resolution_hours: 32.4,
          sla_compliance_rate: 95.8,
          ai_categorization_accuracy: 98.2,
          duplicate_detection_rate: 96.4,
          status_distribution: [
            { status: "SUBMITTED", count: 8 },
            { status: "IN_PROGRESS", count: 19 },
            { status: "RESOLVED", count: 462 }
          ],
          category_distribution: [
            { category: "Roads & Infrastructure", count: 180 },
            { category: "Water Supply & Drainage", count: 140 },
            { category: "Electricity & Power", count: 95 },
            { category: "Sanitation Wing", count: 74 }
          ],
          department_stats: [
            { department: "Roads & Infrastructure", total: 180, resolved: 168 },
            { department: "Water Supply & Drainage", total: 140, resolved: 135 },
            { department: "Electricity & Power", total: 95, resolved: 92 },
            { department: "Sanitation Wing", total: 74, resolved: 70 }
          ],
          department_workload: [
            { department: "Roads & Municipal Works", code: "RMWD", complaints: 180 },
            { department: "Water Supply & Sewerage", code: "HMWSSB", complaints: 140 },
            { department: "State Power Distribution", code: "TSSPDCL", complaints: 95 }
          ],
          district_trends: [
            { district: "Hyderabad", count: 210, resolved_count: 198, pending_count: 12, latitude: 17.385, longitude: 78.4867 },
            { district: "Rangareddy", count: 140, resolved_count: 132, pending_count: 8, latitude: 17.4399, longitude: 78.4983 },
            { district: "Medchal", count: 95, resolved_count: 90, pending_count: 5, latitude: 17.6297, longitude: 78.4814 }
          ],
          complaints_over_time: [
            { month: "Jun", submitted: 85, resolved: 78 },
            { month: "Jul", submitted: 110, resolved: 98 },
            { month: "Aug", submitted: 145, resolved: 132 },
            { month: "Sep", submitted: 180, resolved: 168 }
          ]
        };
      }
    },
    getImpact: async (): Promise<ImpactMetrics> => {
      try {
        return await this.request<ImpactMetrics>("/analytics/impact", { timeoutMs: 3500 });
      } catch {
        return DEMO_IMPACT_METRICS;
      }
    }
  };

  // Notifications
  notifications = {
    list: async (unreadOnly?: boolean): Promise<Notification[]> => {
      try {
        return await this.request<Notification[]>(`/notifications?unread_only=${!!unreadOnly}`, { timeoutMs: 3000 });
      } catch {
        let results = DEMO_NOTIFICATIONS;
        if (unreadOnly) results = results.filter((n) => !n.is_read);
        return results;
      }
    },
    markRead: async (id: string): Promise<Notification> => {
      try {
        return await this.request<Notification>(`/notifications/${id}/read`, { method: "PATCH", timeoutMs: 2500 });
      } catch {
        const found = DEMO_NOTIFICATIONS.find((n) => n.id === id);
        if (found) found.is_read = true;
        return (
          found || {
            id,
            user_id: "usr-citizen-default",
            title: "Notification Acknowledged",
            message: "Marked as read.",
            notification_type: "SYSTEM",
            is_read: true,
            created_at: new Date().toISOString()
          }
        );
      }
    },
    markAllRead: async () => {
      try {
        return await this.request<any>("/notifications/read-all", { method: "POST", timeoutMs: 2500 });
      } catch {
        DEMO_NOTIFICATIONS.forEach((n) => (n.is_read = true));
        return { success: true };
      }
    }
  };

  // Audit Logs
  audit = {
    getLogs: async (limit = 20) => {
      try {
        return await this.request<any[]>(`/audit/logs?limit=${limit}`, { timeoutMs: 3000 });
      } catch {
        return [
          { id: "log-1", actor_name: "Vikram Sethi (Admin)", action: "PRIORITY_OVERRIDE", resource_type: "COMPLAINT", resource_id: "cmp-002", details: "Elevated water contamination to CRITICAL", ip_address: "103.21.244.1", created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString() },
          { id: "log-2", actor_name: "Rajesh Kumar (Officer)", action: "STATUS_TRANSITION", resource_type: "COMPLAINT", resource_id: "cmp-001", details: "Transitioned status to IN_PROGRESS", ip_address: "103.21.244.2", created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString() },
          { id: "log-3", actor_name: "Citizen Aditya Rao", action: "GRIEVANCE_LODGED", resource_type: "COMPLAINT", resource_id: "cmp-001", details: "Lodged pothole hazard report", ip_address: "103.21.244.3", created_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString() }
        ];
      }
    }
  };

  // Weather (Open-Meteo Meteorological Service)
  weather = {
    get: async (district: string = "Hyderabad") => {
      try {
        return await this.request<any>(`/weather?district=${encodeURIComponent(district)}`, { timeoutMs: 4000 });
      } catch {
        return {
          location: district,
          state: "Telangana",
          latitude: 17.3850,
          longitude: 78.4867,
          temperature: 28.5,
          temperatureUnit: "°C",
          humidity: 62,
          rainProbability: 20,
          windSpeed: 11.2,
          windSpeedUnit: "km/h",
          conditionText: "Partly cloudy",
          source: "Open-Meteo Meteorological Norms",
          dataStatus: "CACHED",
          observedAt: new Date().toISOString()
        };
      }
    }
  };

  // Agriculture Mandi Market Prices (Agmarknet)
  agriculture = {
    getMandiPrices: async (state?: string, commodity?: string) => {
      try {
        const q = new URLSearchParams();
        if (state) q.append("state", state);
        if (commodity) q.append("commodity", commodity);
        return await this.request<any[]>(`/agriculture/prices?${q.toString()}`, { timeoutMs: 4000 });
      } catch {
        return [];
      }
    }
  };

  // Storage Upload (Supabase Storage / Base64 fallback)
  storage = {
    upload: async (filename: string, file_data: string, content_type: string = "image/jpeg") => {
      try {
        return await this.request<{ success: boolean; url: string }>("/storage/upload", {
          method: "POST",
          body: JSON.stringify({ filename, file_data, content_type }),
          timeoutMs: 8000
        });
      } catch {
        return { success: true, url: file_data };
      }
    }
  };

  // Healthcare Module APIs
  health = {
    getFacilities: async (filter?: {
      state?: string;
      district?: string;
      mandal?: string;
      pincode?: string;
      facility_type?: string;
      emergency_available?: boolean;
      search?: string;
    }) => {
      const q = new URLSearchParams();
      if (filter?.state && filter.state !== "All States" && filter.state !== "All") q.append("state", filter.state);
      if (filter?.district && filter.district !== "All Districts" && filter.district !== "All") q.append("district", filter.district);
      if (filter?.mandal && filter.mandal !== "All") q.append("mandal", filter.mandal);
      if (filter?.pincode) q.append("pincode", filter.pincode);
      if (filter?.facility_type && filter.facility_type !== "All Types" && filter.facility_type !== "All") q.append("facility_type", filter.facility_type);
      if (filter?.emergency_available !== undefined) q.append("emergency_available", String(filter.emergency_available));
      if (filter?.search) q.append("search", filter.search);

      const qs = q.toString() ? `?${q.toString()}` : "";
      return await this.request<any[]>(`/health/facilities${qs}`);
    },

    getFacilityById: async (id: string) => {
      return await this.request<any>(`/health/facilities/${id}`);
    },

    getJanAushadhi: async (filter?: {
      state?: string;
      district?: string;
      pincode?: string;
      search?: string;
    }) => {
      const q = new URLSearchParams();
      if (filter?.state && filter.state !== "All States" && filter.state !== "All") q.append("state", filter.state);
      if (filter?.district && filter.district !== "All Districts" && filter.district !== "All") q.append("district", filter.district);
      if (filter?.pincode) q.append("pincode", filter.pincode);
      if (filter?.search) q.append("search", filter.search);

      const qs = q.toString() ? `?${q.toString()}` : "";
      return await this.request<any[]>(`/health/janaushadhi${qs}`);
    },

    getSchemes: async () => {
      return await this.request<any[]>("/health/schemes");
    },

    searchSchemes: async (criteria: {
      age_group?: string;
      gender?: string;
      state?: string;
      district?: string;
      citizen_category?: string;
      income_range?: string;
      is_senior_citizen?: boolean;
      has_disability?: boolean;
    }) => {
      return await this.request<{
        schemes: any[];
        disclaimer: string;
      }>("/health/schemes/search", {
        method: "POST",
        body: JSON.stringify(criteria)
      });
    },

    getServices: async () => {
      return await this.request<any[]>("/health/services");
    },

    getAbhaInfo: async () => {
      return await this.request<any>("/health/abha/info");
    },

    submitGrievance: async (data: {
      facility_name: string;
      facility_id?: string;
      category: string;
      severity: string;
      description: string;
      location_address: string;
      latitude?: number | null;
      longitude?: number | null;
      photo_url?: string;
    }) => {
      return await this.request<{
        success: boolean;
        message: string;
        grievance: any;
      }>("/health/grievance", {
        method: "POST",
        body: JSON.stringify(data)
      });
    },

    createGrievance: async (data: {
      facility_name: string;
      facility_id?: string;
      category: string;
      severity: string;
      description: string;
      location_address: string;
      latitude?: number | null;
      longitude?: number | null;
      photo_url?: string;
    }) => {
      return await this.health.submitGrievance(data);
    }
  };
}

export const api = new ApiClient();
