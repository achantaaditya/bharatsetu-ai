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
  createOrUpdateProfile(data: Partial<ProfileTable> & { mobile: string; full_name: string }): Promise<User>;
  updateProfileDetails(id: string, updates: Partial<ProfileTable>): Promise<User | null>;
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
  listForUser(userId: string): Promise<Notification[]>;
  create(userId: string, type: string, title: string, message: string, data?: any): Promise<void>;
  markAsRead(notificationId: string, userId: string): Promise<boolean>;
}

export interface IAnalyticsRepository {
  getCitizenMetrics(userId: string): Promise<any>;
  getOfficerMetrics(officerId?: string): Promise<any>;
  getAdminMetrics(): Promise<any>;
  getImpactMetrics(): Promise<ImpactMetrics>;
}
