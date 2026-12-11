/**
 * BharatSetu AI - Unified Database Repository Types
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 */

import { User, Complaint, Scheme, Notification, ImpactMetrics } from "@/types";
import { ComplaintStatus, ComplaintPriority, ProfileTable } from "../supabase/schema";

export interface CreateComplaintInput {
  citizen_id: string;
  category: string;
  subcategory?: string;
  title: string;
  description: string;
  state?: string;
  district?: string;
  mandal?: string;
  village?: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  priority?: ComplaintPriority;
  priority_score?: number;
  sla_hours?: number;
  attachments?: Array<{ url: string; file_type: string; file_size: number }>;
}

export interface ComplaintFilter {
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
  citizen_id?: string;
  assigned_officer_id?: string;
  department_id?: string;
  state?: string;
  district?: string;
}

export interface IProfilesRepository {
  getById(id: string): Promise<User | null>;
  getByMobile(mobile: string): Promise<User | null>;
  getByEmail(email: string): Promise<User | null>;
  getByEmailOrMobile(identifier: string): Promise<User | null>;
  createOrUpdateProfile(data: Partial<ProfileTable> & { mobile: string; full_name: string; password_hash?: string }): Promise<User>;
  updateProfileDetails(id: string, updates: Partial<ProfileTable>): Promise<User | null>;
  verifyPassword(identifier: string, plainText: string): Promise<{ valid: boolean; user?: User }>;
  setPassword(userIdOrMobile: string, passwordHash: string): Promise<boolean>;
}

export interface IComplaintsRepository {
  list(filter?: ComplaintFilter): Promise<Complaint[]>;
  getByIdOrTicket(idOrTicket: string): Promise<Complaint | null>;
  create(input: CreateComplaintInput): Promise<Complaint>;
  updateStatus(complaintId: string, status: ComplaintStatus, remarks: string, officerId?: string): Promise<Complaint | null>;
  addComment(complaintId: string, userId: string, comment: string, isInternal?: boolean): Promise<{ id: string; comment: string; created_at: string }>;
}

export interface ISchemesRepository {
  list(filter?: { search?: string; category?: string; state?: string }): Promise<Scheme[]>;
  getBySlugOrId(idOrSlug: string): Promise<Scheme | null>;
  bookmarkScheme(userId: string, schemeId: string): Promise<boolean>;
  getUserBookmarks(userId: string): Promise<string[]>;
}

export interface INotificationsRepository {
  listForUser(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  create(userId: string, type: string, title: string, message: string, data?: any): Promise<void>;
  markAsRead(notificationId: string, userId: string): Promise<boolean>;
  markAllAsRead(userId: string): Promise<boolean>;
}

export interface IAnalyticsRepository {
  getCitizenMetrics(userId: string): Promise<any>;
  getOfficerMetrics(officerId?: string): Promise<any>;
  getAdminMetrics(): Promise<any>;
  getImpactMetrics(): Promise<ImpactMetrics>;
}

export interface HealthFacility {
  id: string;
  name: string;
  facility_type: string;
  state: string;
  district: string;
  mandal?: string;
  address: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  phone_number?: string;
  emergency_available: boolean;
  opd_available: boolean;
  opd_timings?: string;
  bed_capacity?: number;
  ayushman_empaneled?: boolean;
  source: string;
  last_verified_at: string;
}

export interface JanAushadhiKendra {
  id: string;
  kendra_code: string;
  name: string;
  kendra_name?: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  phone?: string;
  phone_number?: string;
  operating_agency?: string;
  operating_hours?: string;
  source: string;
  official_url: string;
  last_verified_at: string;
}

export interface HealthScheme {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  state: string;
  state_applicability?: string;
  ministry_department?: string;
  eligibility: any;
  eligibility_indicators?: string[];
  documents?: string[];
  required_documents?: string[];
  benefits: string;
  official_url?: string;
  official_portal_url?: string;
  source?: string;
  last_verified?: string;
  last_verified_at?: string;
}

export interface HealthService {
  id: string;
  name: string;
  category: string;
  description: string;
  benefits?: string;
  charges_info?: string;
  delivery_mode?: string;
  delivery_centres?: string[];
  target_beneficiary?: string;
  official_portal?: string;
  official_guideline_url?: string;
  source: string;
  last_verified_at?: string;
}

export interface HealthGrievance {
  id: string;
  ticket_number: string;
  citizen_id: string;
  facility_name: string;
  facility_id?: string;
  category: string;
  severity: string;
  description: string;
  location_address: string;
  latitude?: number | null;
  longitude?: number | null;
  photo_url?: string;
  status: string;
  priority: string;
  priority_score: number;
  sla_hours: number;
  sla_deadline: string;
  created_at: string;
}

export interface IHealthRepository {
  listFacilities(filter?: {
    state?: string;
    district?: string;
    mandal?: string;
    pincode?: string;
    facility_type?: string;
    emergency_available?: boolean;
    search?: string;
  }): Promise<HealthFacility[]>;
  getFacilityById(id: string): Promise<HealthFacility | null>;
  listJanAushadhi(filter?: {
    state?: string;
    district?: string;
    pincode?: string;
    search?: string;
  }): Promise<JanAushadhiKendra[]>;
  listSchemes(): Promise<HealthScheme[]>;
  searchSchemes(criteria: {
    age_group?: string;
    gender?: string;
    state?: string;
    district?: string;
    citizen_category?: string;
    income_range?: string;
    is_senior_citizen?: boolean;
    has_disability?: boolean;
  }): Promise<{
    schemes: Array<HealthScheme & { relevanceScore: number; matchReasons: string[] }>;
    disclaimer: string;
  }>;
  listServices(): Promise<HealthService[]>;
  createGrievance(input: {
    citizen_id: string;
    facility_name: string;
    facility_id?: string;
    category: string;
    severity: string;
    description: string;
    location_address: string;
    latitude?: number | null;
    longitude?: number | null;
    photo_url?: string;
  }): Promise<HealthGrievance>;
}

export interface UserLogin {
  id: string;
  user_id: string | null;
  mobile: string;
  login_method: "OTP_WHATSAPP" | "OTP_SMS" | "PASSWORD" | "SESSION_REFRESH";
  status: "SUCCESS" | "FAILED";
  failure_reason?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  device_type?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface ActiveSession {
  id: string;
  user_id: string;
  session_token_hash: string;
  ip_address?: string | null;
  user_agent?: string | null;
  device_type?: string | null;
  is_active: boolean;
  last_active_at: string;
  expires_at: string;
  revoked_at?: string | null;
  created_at: string;
}

export interface RecordLoginInput {
  user_id?: string | null;
  mobile: string;
  login_method?: "OTP_WHATSAPP" | "OTP_SMS" | "PASSWORD" | "SESSION_REFRESH";
  status: "SUCCESS" | "FAILED";
  failure_reason?: string;
  ip_address?: string;
  user_agent?: string;
  device_type?: string;
  metadata?: Record<string, any>;
}

export interface CreateSessionInput {
  user_id: string;
  session_token_hash: string;
  ip_address?: string;
  user_agent?: string;
  device_type?: string;
  expires_in_seconds?: number;
}

export interface ILoginAuditRepository {
  recordLogin(input: RecordLoginInput): Promise<UserLogin>;
  listLoginHistory(userIdOrMobile: string, limit?: number): Promise<UserLogin[]>;
  createSession(input: CreateSessionInput): Promise<ActiveSession>;
  getActiveSessions(userId: string): Promise<ActiveSession[]>;
  revokeSession(sessionIdOrTokenHash: string): Promise<boolean>;
  revokeAllUserSessions(userId: string): Promise<boolean>;
  updateProfileLastLogin(userId: string, ip?: string): Promise<void>;
}


