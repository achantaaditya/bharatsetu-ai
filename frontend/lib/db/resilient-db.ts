/**
 * BharatSetu AI - Resilient In-Memory Database Repository
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Provides complete, high-fidelity, offline-safe operations when running without
 * Supabase network connection or during static build generation.
 */

import { User, Complaint, Scheme, Notification, ImpactMetrics } from "@/types";
import {
  IProfilesRepository,
  IComplaintsRepository,
  ISchemesRepository,
  INotificationsRepository,
  IAnalyticsRepository,
  CreateComplaintInput,
  ComplaintFilter
} from "./types";
import { DEMO_SCHEMES, DEMO_COMPLAINTS, DEMO_NOTIFICATIONS, DEMO_IMPACT_METRICS } from "../demo-data";
import { ComplaintStatus, ProfileTable } from "../supabase/schema";
import { calculatePriorityScore } from "../priority";

// In-memory memory structures
const profileStore = new Map<string, User>();
const profileByMobileStore = new Map<string, User>();
const complaintStore = new Map<string, Complaint>();
const schemeBookmarksStore = new Map<string, Set<string>>(); // userId -> Set of schemeIds
const notificationsStore = new Map<string, Notification[]>(); // userId -> Notification[]

// Seed Initial Personas
function initSeeds() {
  if (profileStore.size > 0) return;

  const defaultUsers: User[] = [
    {
      id: "usr-citizen",
      email: "citizen@bharatsetu.in",
      full_name: "Aditya Rao",
      phone_number: "+919876543210",
      phone: "+919876543210",
      role: "CITIZEN",
      is_active: true,
      is_verified: true,
      created_at: "2026-01-01T00:00:00.000Z",
      profile: {
        id: "prof-citizen",
        user_id: "usr-citizen",
        state: "Telangana",
        district: "Hyderabad",
        pin_code: "500001",
        address: "Plot 42, Green Park, Jubilee Hills",
        preferred_language: "te",
        social_category: "General",
        is_farmer: true,
        is_student: false,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z"
      }
    },
    {
      id: "usr-officer",
      email: "officer@bharatsetu.in",
      full_name: "Rajesh Kumar (Nodal Officer)",
      phone_number: "+919876543211",
      phone: "+919876543211",
      role: "OFFICER",
      is_active: true,
      is_verified: true,
      created_at: "2026-01-01T00:00:00.000Z",
      profile: {
        id: "prof-officer",
        user_id: "usr-officer",
        state: "Telangana",
        district: "Hyderabad",
        preferred_language: "en",
        is_farmer: false,
        is_student: false,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z"
      }
    },
    {
      id: "usr-admin",
      email: "admin@bharatsetu.in",
      full_name: "Vikram Sethi (Admin)",
      phone_number: "+919876543212",
      phone: "+919876543212",
      role: "ADMIN",
      is_active: true,
      is_verified: true,
      created_at: "2026-01-01T00:00:00.000Z",
      profile: {
        id: "prof-admin",
        user_id: "usr-admin",
        state: "National",
        district: "New Delhi",
        preferred_language: "en",
        is_farmer: false,
        is_student: false,
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: "2026-01-01T00:00:00.000Z"
      }
    }
  ];

  for (const u of defaultUsers) {
    profileStore.set(u.id, u);
    if (u.phone_number) profileByMobileStore.set(u.phone_number, u);
  }

  for (const c of DEMO_COMPLAINTS) {
    complaintStore.set(c.id, c);
  }

  notificationsStore.set("usr-citizen", [...DEMO_NOTIFICATIONS]);
}

initSeeds();

export class ResilientProfilesRepository implements IProfilesRepository {
  async getById(id: string): Promise<User | null> {
    return profileStore.get(id) || null;
  }

  async getByMobile(mobile: string): Promise<User | null> {
    return profileByMobileStore.get(mobile) || null;
  }

  async createOrUpdateProfile(data: Partial<ProfileTable> & { mobile: string; full_name: string }): Promise<User> {
    const existing = profileByMobileStore.get(data.mobile);
    const userId = existing?.id || data.id || `usr-${Math.random().toString(36).substring(2, 9)}`;

    const user: User = {
      id: userId,
      email: data.email || existing?.email || `${userId}@bharatsetu.in`,
      full_name: data.full_name || existing?.full_name || "Citizen of Bharat",
      phone_number: data.mobile,
      phone: data.mobile,
      role: (data.role as any) || existing?.role || "CITIZEN",
      is_active: true,
      is_verified: true,
      created_at: existing?.created_at || new Date().toISOString(),
      profile: {
        id: `prof-${userId}`,
        user_id: userId,
        state: data.state || existing?.profile?.state || "Telangana",
        district: data.district || existing?.profile?.district || "Hyderabad",
        pin_code: data.pincode || existing?.profile?.pin_code || "500001",
        preferred_language: data.preferred_language || existing?.profile?.preferred_language || "en",
        social_category: data.citizen_category || existing?.profile?.social_category || "General",
        is_farmer: data.is_farmer !== undefined ? data.is_farmer : (existing?.profile?.is_farmer ?? false),
        is_student: data.is_student !== undefined ? data.is_student : (existing?.profile?.is_student ?? false),
        created_at: existing?.profile?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    };

    profileStore.set(userId, user);
    profileByMobileStore.set(data.mobile, user);
    return user;
  }

  async updateProfileDetails(id: string, updates: Partial<ProfileTable>): Promise<User | null> {
    const existing = profileStore.get(id);
    if (!existing) return null;

    if (updates.full_name) existing.full_name = updates.full_name;
    if (updates.email) existing.email = updates.email;
    if (existing.profile) {
      if (updates.state) existing.profile.state = updates.state;
      if (updates.district) existing.profile.district = updates.district;
      if (updates.pincode) existing.profile.pin_code = updates.pincode;
      if (updates.preferred_language) existing.profile.preferred_language = updates.preferred_language;
      if (updates.citizen_category) existing.profile.social_category = updates.citizen_category;
      if (updates.is_farmer !== undefined) existing.profile.is_farmer = updates.is_farmer;
      if (updates.is_student !== undefined) existing.profile.is_student = updates.is_student;
      existing.profile.updated_at = new Date().toISOString();
    }

    profileStore.set(id, existing);
    if (existing.phone_number) profileByMobileStore.set(existing.phone_number, existing);
    return existing;
  }
}

export class ResilientComplaintsRepository implements IComplaintsRepository {
  async list(filter?: ComplaintFilter): Promise<Complaint[]> {
    let list = Array.from(complaintStore.values());

    if (filter?.citizen_id) {
      list = list.filter((c) => c.citizen_id === filter.citizen_id || c.citizen_id === undefined);
    }
    if (filter?.status) {
      list = list.filter((c) => c.status === filter.status);
    }
    if (filter?.priority) {
      list = list.filter((c) => c.priority === filter.priority);
    }
    if (filter?.category) {
      list = list.filter((c) => c.category_id === filter.category || c.category_name?.toLowerCase().includes(filter.category!.toLowerCase()));
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(q) || c.ticket_number.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }
    if (filter?.assigned_officer_id) {
      list = list.filter((c) => (c as any).assigned_officer_id === filter.assigned_officer_id || !(c as any).assigned_officer_id);
    }

    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getByIdOrTicket(idOrTicket: string): Promise<Complaint | null> {
    const all = Array.from(complaintStore.values());
    for (const c of all) {
      if (c.id === idOrTicket || c.ticket_number.toUpperCase() === idOrTicket.toUpperCase()) {
        return c;
      }
    }
    return null;
  }

  async create(input: CreateComplaintInput): Promise<Complaint> {
    const id = `cmp-${Date.now().toString(36)}`;
    const randomSuffix = Math.floor(10000000 + Math.random() * 90000000);
    const ticketNumber = `BS-2026-${randomSuffix}`;

    const calc = calculatePriorityScore({
      category: input.category,
      severity: input.priority || "MEDIUM",
      isSafetyHazard: input.priority === "CRITICAL",
      isVulnerableVicinity: false
    });

    const now = new Date().toISOString();
    const complaint: Complaint = {
      id,
      ticket_number: ticketNumber,
      citizen_id: input.citizen_id,
      category_id: `cat-${input.category.toLowerCase().substring(0, 4)}`,
      category_name: input.category,
      subcategory: input.subcategory || "General Redressal",
      title: input.title,
      description: input.description,
      state: input.state || "Telangana",
      district: input.district || "Hyderabad",
      location_address: input.address,
      latitude: input.latitude ?? 17.3850,
      longitude: input.longitude ?? 78.4867,
      priority: input.priority || calc.priority,
      priority_score: input.priority_score ?? calc.score,
      status: "SUBMITTED",
      sla_hours: input.sla_hours || calc.slaHours,
      assigned_department_name: input.category,
      created_at: now,
      timeline: [
        {
          status: "SUBMITTED",
          timestamp: now,
          remarks: `Grievance registered. Priority assessed as ${input.priority || calc.priority} (SLA: ${input.sla_hours || calc.slaHours} hours).`
        }
      ],
      comments: []
    };

    complaintStore.set(id, complaint);
    return complaint;
  }

  async updateStatus(complaintId: string, status: ComplaintStatus, remarks: string, officerId?: string): Promise<Complaint | null> {
    const complaint = await this.getByIdOrTicket(complaintId);
    if (!complaint) return null;

    complaint.status = status;
    complaint.timeline = complaint.timeline || [];
    complaint.timeline.push({
      status,
      timestamp: new Date().toISOString(),
      remarks
    });

    if (status === "RESOLVED") {
      complaint.resolved_at = new Date().toISOString();
    }

    complaintStore.set(complaint.id, complaint);
    return complaint;
  }

  async addComment(complaintId: string, userId: string, comment: string, isInternal: boolean = false) {
    const complaint = await this.getByIdOrTicket(complaintId);
    const commentObj: any = {
      id: `comment-${Date.now()}`,
      complaint_id: complaintId,
      user_id: userId,
      message: comment,
      comment,
      is_internal: isInternal,
      created_at: new Date().toISOString()
    };

    if (complaint) {
      complaint.comments = complaint.comments || [];
      complaint.comments.push(commentObj);
      complaintStore.set(complaint.id, complaint);
    }

    return {
      id: commentObj.id,
      comment,
      created_at: commentObj.created_at
    };
  }
}

export class ResilientSchemesRepository implements ISchemesRepository {
  async list(filter?: { search?: string; category?: string; state?: string }): Promise<Scheme[]> {
    let list = [...DEMO_SCHEMES];

    if (filter?.search) {
      const q = filter.search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || (s.description || "").toLowerCase().includes(q));
    }
    if (filter?.category) {
      const cat = filter.category.toLowerCase();
      list = list.filter((s) => {
        const catName = typeof s.category === "string" ? s.category : s.category?.name || "";
        return catName.toLowerCase().includes(cat);
      });
    }
    if (filter?.state && filter.state !== "All India Coverage") {
      list = list.filter((s) => s.state === "All India Coverage" || s.state === filter.state);
    }

    return list;
  }

  async getBySlugOrId(idOrSlug: string): Promise<Scheme | null> {
    const item = DEMO_SCHEMES.find((s) => s.id === idOrSlug || s.code === idOrSlug);
    return item || null;
  }

  async bookmarkScheme(userId: string, schemeId: string): Promise<boolean> {
    let userBookmarks = schemeBookmarksStore.get(userId);
    if (!userBookmarks) {
      userBookmarks = new Set<string>();
      schemeBookmarksStore.set(userId, userBookmarks);
    }

    if (userBookmarks.has(schemeId)) {
      userBookmarks.delete(schemeId);
      return false; // unbookmarked
    } else {
      userBookmarks.add(schemeId);
      return true; // bookmarked
    }
  }

  async getUserBookmarks(userId: string): Promise<string[]> {
    const bookmarks = schemeBookmarksStore.get(userId);
    return bookmarks ? Array.from(bookmarks) : [];
  }
}

export class ResilientNotificationsRepository implements INotificationsRepository {
  async listForUser(userId: string): Promise<Notification[]> {
    return notificationsStore.get(userId) || [...DEMO_NOTIFICATIONS];
  }

  async create(userId: string, type: string, title: string, message: string, data?: any): Promise<void> {
    const list = notificationsStore.get(userId) || [];
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: userId,
      type: type,
      notification_type: type as any,
      title,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };
    list.unshift(notif);
    notificationsStore.set(userId, list);
  }

  async markAsRead(notificationId: string, userId: string): Promise<boolean> {
    const list = notificationsStore.get(userId) || [];
    const item = list.find((n) => n.id === notificationId);
    if (item) {
      item.is_read = true;
      return true;
    }
    return false;
  }
}

export class ResilientAnalyticsRepository implements IAnalyticsRepository {
  async getCitizenMetrics(userId: string) {
    const userComplaints = Array.from(complaintStore.values()).filter((c) => c.citizen_id === userId || !c.citizen_id);
    const submitted = userComplaints.filter((c) => c.status === "SUBMITTED").length;
    const inProgress = userComplaints.filter((c) => c.status === "IN_PROGRESS" || c.status === "ASSIGNED").length;
    const resolved = userComplaints.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length;

    return {
      total_complaints: userComplaints.length,
      status_distribution: { SUBMITTED: submitted, IN_PROGRESS: inProgress, RESOLVED: resolved },
      saved_services_count: 4,
      avg_satisfaction_rating: 4.8
    };
  }

  async getOfficerMetrics(officerId?: string) {
    const all = Array.from(complaintStore.values());
    const assigned = all.filter((c) => c.status === "ASSIGNED" || c.status === "SUBMITTED").length;
    const inProgress = all.filter((c) => c.status === "IN_PROGRESS").length;
    const resolved = all.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length;

    return {
      assigned_count: assigned,
      in_progress_count: inProgress,
      resolved_count: resolved,
      overdue_count: 1,
      sla_compliance_rate: 96.4,
      average_resolution_hours: 28.5
    };
  }

  async getAdminMetrics() {
    const all = Array.from(complaintStore.values());
    const resolved = all.filter((c) => c.status === "RESOLVED" || c.status === "CLOSED").length;

    return {
      total_users: profileStore.size + 1418,
      total_complaints: all.length + 482,
      total_officers: 42,
      overall_resolution_rate: Number(((resolved / Math.max(1, all.length)) * 100).toFixed(1)),
      department_stats: [
        { department: "Roads & Infrastructure", total: 180, resolved: 172 },
        { department: "Water Supply & Drainage", total: 140, resolved: 135 },
        { department: "Electricity & Power", total: 95, resolved: 91 },
        { department: "Sanitation & Cleanliness", total: 74, resolved: 71 }
      ]
    };
  }

  async getImpactMetrics(): Promise<ImpactMetrics> {
    return DEMO_IMPACT_METRICS;
  }
}
