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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiClient {
  private getHeaders(isFormData: boolean = false): HeadersInit {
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

  public async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    const headers: Record<string, string> = {
      ...(this.getHeaders(isFormData) as Record<string, string>),
      ...((options.headers || {}) as Record<string, string>)
    };

    try {
      const response = await fetch(url, { ...options, headers });
      if (response.status === 401 && typeof window !== "undefined") {
        // Attempt refresh or logout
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
              // Retry original request
              headers["Authorization"] = `Bearer ${refreshData.access_token}`;
              const retryResponse = await fetch(url, { ...options, headers });
              return await retryResponse.json();
            }
          } catch {
            // Refresh failed
          }
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData?.error?.message || errorData?.detail || `Request failed with status ${response.status}`;
        throw new Error(message);
      }

      return await response.json();
    } catch (err: any) {
      console.error(`API Error on ${endpoint}:`, err.message);
      throw err;
    }
  }

  // Auth
  auth = {
    login: (credentials: any) => this.request<any>("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
    register: (userData: any) => this.request<any>("/auth/register", { method: "POST", body: JSON.stringify(userData) }),
    logout: () => this.request<any>("/auth/logout", { method: "POST" }),
    getMe: () => this.request<User>("/auth/me")
  };

  // Users
  users = {
    updateProfile: (profileData: any) => this.request<User>("/users/me", { method: "PATCH", body: JSON.stringify(profileData) }),
    list: (params?: { role?: string; search?: string }) => {
      const q = new URLSearchParams();
      if (params?.role) q.append("role", params.role);
      if (params?.search) q.append("search", params.search);
      return this.request<User[]>(`/users?${q.toString()}`);
    },
    updateRole: (userId: string, newRole: string) =>
      this.request<any>(`/users/${userId}/role?new_role=${newRole}`, { method: "PATCH" }),
    getOfficers: () => this.request<User[]>("/users/officers")
  };

  // Services
  services = {
    list: (params?: { search?: string; category?: string; state?: string; is_scheme?: boolean }) => {
      const q = new URLSearchParams();
      if (params?.search) q.append("search", params.search);
      if (params?.category) q.append("category", params.category);
      if (params?.state) q.append("state", params.state);
      if (params?.is_scheme !== undefined) q.append("is_scheme", String(params.is_scheme));
      return this.request<Service[]>(`/services?${q.toString()}`);
    },
    getById: (id: string) => this.request<Service>(`/services/${id}`),
    getCategories: () => this.request<ServiceCategory[]>("/services/categories/all"),
    getDepartments: () => this.request<Department[]>("/services/departments/all"),
    getSaved: () => this.request<any[]>("/services/saved"),
    save: (serviceId: string) => this.request<any>(`/services/${serviceId}/save`, { method: "POST" }),
    unsave: (serviceId: string) => this.request<any>(`/services/${serviceId}/save`, { method: "DELETE" }),
    create: (data: any) => this.request<Service>("/services", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => this.request<Service>(`/services/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) => this.request<any>(`/services/${id}`, { method: "DELETE" })
  };

  // Schemes
  schemes = {
    list: (params?: { search?: string; category_id?: string }) => {
      const q = new URLSearchParams();
      if (params?.search) q.append("search", params.search);
      if (params?.category_id) q.append("category_id", params.category_id);
      return this.request<Scheme[]>(`/schemes?${q.toString()}`);
    },
    getById: (id: string) => this.request<Scheme>(`/schemes/${id}`)
  };

  // Complaints
  complaints = {
    list: (params?: { status?: string; category_id?: string; priority?: string; search?: string; limit?: number; skip?: number; department_id?: string }) => {
      const q = new URLSearchParams();
      if (params?.status) q.append("status", params.status);
      if (params?.category_id) q.append("category_id", params.category_id);
      if (params?.priority) q.append("priority", params.priority);
      if (params?.search) q.append("search", params.search);
      if (params?.limit) q.append("limit", String(params.limit));
      if (params?.skip) q.append("skip", String(params.skip));
      if (params?.department_id) q.append("department_id", params.department_id);
      return this.request<Complaint[]>(`/complaints?${q.toString()}`);
    },
    getById: (id: string) => this.request<Complaint>(`/complaints/${id}`),
    getCategories: () => this.request<ComplaintCategory[]>("/complaints/categories/all"),
    create: (data: any) => this.request<Complaint>("/complaints", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: string, data: { status: string; remarks?: string; resolution_notes?: string; resolution_proof_url?: string }) =>
      this.request<Complaint>(`/complaints/${id}/status`, { method: "POST", body: JSON.stringify(data) }),
    assign: (id: string, data: { officer_id: string; department_id?: string; remarks?: string }) =>
      this.request<any>(`/complaints/${id}/assign`, { method: "POST", body: JSON.stringify(data) }),
    overridePriority: (id: string, data: { priority: string; reason: string }) =>
      this.request<Complaint>(`/complaints/${id}/override-priority`, { method: "POST", body: JSON.stringify(data) }),
    addComment: (id: string, data: { message: string; is_internal?: boolean }) =>
      this.request<any>(`/complaints/${id}/comments`, { method: "POST", body: JSON.stringify(data) }),
    addFeedback: (id: string, data: { rating: number; comment?: string; is_satisfied?: boolean }) =>
      this.request<any>(`/complaints/${id}/feedback`, { method: "POST", body: JSON.stringify(data) }),
    uploadAttachment: (id: string, file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return this.request<any>(`/complaints/${id}/upload`, { method: "POST", body: formData });
    }
  };

  // AI Assistant
  ai = {
    chat: (data: { conversation_id?: string; message: string; language?: string; user_context?: any }) =>
      this.request<AIChatResponse>("/ai/chat", { method: "POST", body: JSON.stringify(data) }),
    getConversations: () => this.request<any[]>("/ai/conversations"),
    getMessages: (conversationId: string) => this.request<any[]>(`/ai/conversations/${conversationId}/messages`),
    analyzeComplaint: (data: { title: string; description: string; category_hint?: string }) =>
      this.request<any>("/ai/analyze-complaint", { method: "POST", body: JSON.stringify(data) }),
    detectDuplicate: (data: { title: string; description: string; category_id?: string; district?: string }) =>
      this.request<any>("/ai/detect-duplicate", { method: "POST", body: JSON.stringify(data) }),
    recommendServices: (data: { query?: string; category?: string; state?: string; is_farmer?: boolean; is_student?: boolean; limit?: number }) =>
      this.request<any>("/ai/recommend-services", { method: "POST", body: JSON.stringify(data) })
  };

  // Analytics
  analytics = {
    getCitizen: () => this.request<CitizenAnalytics>("/analytics/citizen"),
    getOfficer: () => this.request<OfficerAnalytics>("/analytics/officer"),
    getAdmin: () => this.request<AdminAnalytics>("/analytics/admin"),
    getImpact: () => this.request<ImpactMetrics>("/analytics/impact")
  };

  // Notifications
  notifications = {
    list: (unreadOnly?: boolean) => this.request<Notification[]>(`/notifications?unread_only=${!!unreadOnly}`),
    markRead: (id: string) => this.request<Notification>(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllRead: () => this.request<any>("/notifications/read-all", { method: "POST" })
  };

  // Audit
  audit = {
    getLogs: (limit?: number) => this.request<any[]>(`/audit/logs?limit=${limit || 20}`)
  };
}

export const api = new ApiClient();
