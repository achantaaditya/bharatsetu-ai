/**
 * BharatSetu AI - Supabase Database Schema TypeScript Types
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Accurately models all 17 relational tables from supabase/migrations/20260928_production_schema.sql
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "CITIZEN" | "OFFICER" | "ADMIN" | "SUPER_ADMIN";
export type ComplaintStatus =
  | "SUBMITTED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "FIELD_VERIFICATION"
  | "RESOLVED"
  | "CLOSED"
  | "REJECTED";
export type ComplaintPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type NotificationType = "COMPLAINT_UPDATE" | "SLA_ALERT" | "SCHEME_ANNOUNCEMENT" | "SYSTEM";

export interface ProfileTable {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string | null;
  mobile: string;
  password_hash?: string | null;
  date_of_birth: string | null;
  gender: string | null;
  state: string;
  district: string;
  mandal: string | null;
  village: string | null;
  pincode: string | null;
  preferred_language: string;
  citizen_category: string | null;
  role: UserRole;
  is_farmer: boolean;
  is_student: boolean;
  profile_photo_url: string | null;
  email_verified?: boolean;
  mobile_verified?: boolean;
  account_status?: string;
  last_login_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DepartmentTable {
  id: string;
  name: string;
  code: string;
  description: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  state: string | null;
  district: string | null;
  created_at: string;
  updated_at: string;
}

export interface OfficerTable {
  id: string;
  profile_id: string;
  department_id: string;
  employee_id: string;
  designation: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ComplaintTable {
  id: string;
  ticket_number: string;
  citizen_id: string;
  department_id: string | null;
  assigned_officer_id: string | null;
  category: string;
  subcategory: string | null;
  title: string;
  description: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  priority_score: number;
  state: string;
  district: string;
  mandal: string | null;
  village: string | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
  assigned_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  sla_deadline: string;
}

export interface ComplaintAttachmentTable {
  id: string;
  complaint_id: string;
  file_url: string;
  file_type: string;
  file_size: number;
  uploaded_by: string | null;
  created_at: string;
}

export interface ComplaintTimelineTable {
  id: string;
  complaint_id: string;
  status: ComplaintStatus | string;
  message: string;
  changed_by: string | null;
  created_at: string;
}

export interface ComplaintCommentTable {
  id: string;
  complaint_id: string;
  user_id: string;
  comment: string;
  is_internal: boolean;
  created_at: string;
}

export interface SchemeTable {
  id: string;
  name: string;
  slug: string;
  department: string;
  category: string;
  description: string;
  benefits: string;
  eligibility: Record<string, any>;
  documents_required: string[];
  application_steps: string[];
  official_url: string;
  state: string | null;
  district: string | null;
  is_active: boolean;
  source_name: string;
  source_url: string;
  last_verified_at: string;
  created_at: string;
  updated_at: string;
}

export interface SchemeBookmarkTable {
  id: string;
  user_id: string;
  scheme_id: string;
  created_at: string;
}

export interface NotificationTable {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, any> | null;
  is_read: boolean;
  created_at: string;
}

export interface FeedbackTable {
  id: string;
  complaint_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface AuditLogTable {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, any> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface AIConversationTable {
  id: string;
  user_id: string;
  title: string;
  language: string;
  created_at: string;
  updated_at: string;
}

export interface AIMessageTable {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  provider: string;
  model: string;
  grounded_sources: any[] | null;
  created_at: string;
}

export interface WeatherCacheTable {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  rain_probability: number;
  wind_speed: number;
  description: string;
  source: string;
  observed_at: string;
  expires_at: string;
}

export interface MarketPriceTable {
  id: string;
  commodity: string;
  market: string;
  state: string;
  district: string;
  price: number;
  unit: string;
  source: string;
  observed_at: string;
  expires_at: string;
}

export interface OtpVerificationTable {
  id: string;
  mobile: string;
  otp_hash: string;
  salt: string;
  expires_at: string;
  attempts: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface PushSubscriptionTable {
  id: string;
  user_id: string;
  fcm_token: string;
  device_name: string | null;
  platform: string | null;
  browser: string | null;
  created_at: string;
  updated_at: string;
  last_used_at: string | null;
  is_active: boolean;
}

export interface NotificationPreferenceTable {
  id: string;
  user_id: string;
  push_enabled: boolean;
  email_enabled: boolean;
  sms_enabled: boolean;
  complaint_updates: boolean;
  application_updates: boolean;
  healthcare_updates: boolean;
  service_alerts: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserLoginTable {
  id: string;
  user_id: string | null;
  mobile: string;
  login_method: "OTP_WHATSAPP" | "OTP_SMS" | "PASSWORD" | "SESSION_REFRESH";
  status: "SUCCESS" | "FAILED";
  failure_reason: string | null;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  metadata?: Record<string, any> | null;
  created_at: string;
}

export interface ActiveSessionTable {
  id: string;
  user_id: string;
  session_token_hash: string;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string | null;
  is_active: boolean;
  last_active_at: string;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileTable;
        Insert: Partial<ProfileTable> & Pick<ProfileTable, "full_name" | "mobile">;
        Update: Partial<ProfileTable>;
      };
      departments: {
        Row: DepartmentTable;
        Insert: Partial<DepartmentTable> & Pick<DepartmentTable, "name" | "code">;
        Update: Partial<DepartmentTable>;
      };
      officers: {
        Row: OfficerTable;
        Insert: Partial<OfficerTable> & Pick<OfficerTable, "profile_id" | "department_id" | "employee_id" | "designation">;
        Update: Partial<OfficerTable>;
      };
      complaints: {
        Row: ComplaintTable;
        Insert: Partial<ComplaintTable> & Pick<ComplaintTable, "ticket_number" | "citizen_id" | "category" | "title" | "description" | "address" | "sla_deadline">;
        Update: Partial<ComplaintTable>;
      };
      complaint_attachments: {
        Row: ComplaintAttachmentTable;
        Insert: Partial<ComplaintAttachmentTable> & Pick<ComplaintAttachmentTable, "complaint_id" | "file_url" | "file_type" | "file_size">;
        Update: Partial<ComplaintAttachmentTable>;
      };
      complaint_timeline: {
        Row: ComplaintTimelineTable;
        Insert: Partial<ComplaintTimelineTable> & Pick<ComplaintTimelineTable, "complaint_id" | "status" | "message">;
        Update: Partial<ComplaintTimelineTable>;
      };
      complaint_comments: {
        Row: ComplaintCommentTable;
        Insert: Partial<ComplaintCommentTable> & Pick<ComplaintCommentTable, "complaint_id" | "user_id" | "comment">;
        Update: Partial<ComplaintCommentTable>;
      };
      schemes: {
        Row: SchemeTable;
        Insert: Partial<SchemeTable> & Pick<SchemeTable, "name" | "slug" | "department" | "category" | "description" | "benefits" | "official_url" | "source_name" | "source_url">;
        Update: Partial<SchemeTable>;
      };
      scheme_bookmarks: {
        Row: SchemeBookmarkTable;
        Insert: Partial<SchemeBookmarkTable> & Pick<SchemeBookmarkTable, "user_id" | "scheme_id">;
        Update: Partial<SchemeBookmarkTable>;
      };
      notifications: {
        Row: NotificationTable;
        Insert: Partial<NotificationTable> & Pick<NotificationTable, "user_id" | "type" | "title" | "message">;
        Update: Partial<NotificationTable>;
      };
      feedback: {
        Row: FeedbackTable;
        Insert: Partial<FeedbackTable> & Pick<FeedbackTable, "complaint_id" | "user_id" | "rating">;
        Update: Partial<FeedbackTable>;
      };
      audit_logs: {
        Row: AuditLogTable;
        Insert: Partial<AuditLogTable> & Pick<AuditLogTable, "action" | "entity_type" | "entity_id">;
        Update: Partial<AuditLogTable>;
      };
      ai_conversations: {
        Row: AIConversationTable;
        Insert: Partial<AIConversationTable> & Pick<AIConversationTable, "user_id">;
        Update: Partial<AIConversationTable>;
      };
      ai_messages: {
        Row: AIMessageTable;
        Insert: Partial<AIMessageTable> & Pick<AIMessageTable, "conversation_id" | "role" | "content">;
        Update: Partial<AIMessageTable>;
      };
      weather_cache: {
        Row: WeatherCacheTable;
        Insert: Partial<WeatherCacheTable> & Pick<WeatherCacheTable, "location" | "latitude" | "longitude" | "temperature" | "humidity" | "rain_probability" | "wind_speed" | "description" | "observed_at" | "expires_at">;
        Update: Partial<WeatherCacheTable>;
      };
      market_prices: {
        Row: MarketPriceTable;
        Insert: Partial<MarketPriceTable> & Pick<MarketPriceTable, "commodity" | "market" | "state" | "district" | "price" | "observed_at" | "expires_at">;
        Update: Partial<MarketPriceTable>;
      };
      otp_verifications: {
        Row: OtpVerificationTable;
        Insert: Partial<OtpVerificationTable> & Pick<OtpVerificationTable, "mobile" | "otp_hash" | "salt" | "expires_at">;
        Update: Partial<OtpVerificationTable>;
      };
      push_subscriptions: {
        Row: PushSubscriptionTable;
        Insert: Partial<PushSubscriptionTable> & Pick<PushSubscriptionTable, 'user_id' | 'fcm_token'>;
        Update: Partial<PushSubscriptionTable>;
      };
      notification_preferences: {
        Row: NotificationPreferenceTable;
        Insert: Partial<NotificationPreferenceTable> & Pick<NotificationPreferenceTable, 'user_id'>;
        Update: Partial<NotificationPreferenceTable>;
      };
      user_logins: {
        Row: UserLoginTable;
        Insert: Partial<UserLoginTable> & Pick<UserLoginTable, 'mobile'>;
        Update: Partial<UserLoginTable>;
      };
      active_sessions: {
        Row: ActiveSessionTable;
        Insert: Partial<ActiveSessionTable> & Pick<ActiveSessionTable, 'user_id' | 'session_token_hash' | 'expires_at'>;
        Update: Partial<ActiveSessionTable>;
      };
    };
  };
}
